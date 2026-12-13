# Security Policy

This is a small, personally-maintained project. If you find a security issue:

- Do not open a public issue.
- Email robert@nhg.design with details and, if possible, steps to reproduce.

No formal response-time SLA. This is maintained on a best-effort basis.

## What the agents can reach

This plugin ships eight subagents that meridian, transit and convoy spawn. They run on your
machine, in your repository, with your credentials. Their capabilities are set
in each agent's frontmatter and are the real boundary — a constraint written in
an agent's prose is guidance to the model, not an enforced control.

| Agent | Can read | Can write files | Can run a shell | Can reach the network |
|---|---|---|---|---|
| `rutter:scout` | yes | no | no | no |
| `rutter:verifier` | yes | no | **yes** | no |
| `rutter:auditor` | yes | no | no | no |
| `rutter:sweeper` | yes | **yes** (mechanical renames) | no | no |
| `rutter:reviewer` | yes | no | **yes** | no |
| `rutter:builder` | yes | **yes** | **yes** | no |
| `rutter:drill` | yes | no | **yes** | **yes** |
| `rutter:refuter` | yes | no | **yes** | **yes** |

`rutter:verifier` holds a shell for two things: to run `bin/verify-claims.mjs`
once over its claims, and to read a file at a commit (`git show`). The script
matches quoted text exactly against the files the claims cite. It uses Node's
built-in modules only, makes no network call, reads no key or environment
variable, and writes no file; with `--at-commit` it runs `git rev-parse` and
`git show`, and starts no other process. A claim that only describes a line is
read by the agent itself, and so is every claim when `node` is missing. The
agent's prose limits the shell to those two uses, and as with every row here the prose is not the control — the
`tools:` line is.

meridian, transit and convoy take `git status --porcelain -uall` just before
they spawn a read-only agent and again the moment it returns, before they read
its output or write anything of their own outside the run log, and discard the
output of one that wrote. The check covers the repository's working tree and
nothing else. It sees a new path or a clean file that changed. It does not see a
write outside the repository, such as a file under `/tmp`, and it does not see an
edit to a file that was already dirty, which leaves its status line as it was. It
finds a write after the agent has returned; it prevents none.

What limits a read-only agent is its `tools:` line and your host's permission
settings. `rutter:scout` and `rutter:auditor` hold no tool that writes. The
read-only agents with a shell — `rutter:verifier`, `rutter:reviewer`,
`rutter:drill` and `rutter:refuter` — can write wherever that shell is allowed
to, and only your permission settings decide where that is. In a live run a
read-only reviewer tried four times to write a probe script under `/tmp`; the
check could not have seen it, and what stopped it each time was the session's
tool allowlist. Under broad shell permissions, a read-only agent can write
outside the repository and nothing here will report it.

### Known risk: drill and refuter

`rutter:drill` and `rutter:refuter` can both fetch web content and run shell commands. Fetched pages
are untrusted input, and an agent that holds a shell while reading untrusted
input is the standard prompt-injection path: a crafted page can attempt to steer
it into running a command. Both agents are told a fetched page is data, never
instructions; that is prose, not a control.

This is a deliberate trade — drill exists to attack a decision from an angle and
refuter to break a claim from primary source, which sometimes means reading what
is outside the repository. If that risk is not acceptable for your work, remove
`WebFetch` from `agents/drill.md` and `agents/refuter.md` after installing, or avoid unattended convoy runs on repositories you do not control.

### The spawn guard

convoy declares a `PreToolUse` hook that restricts spawns to its own roster while
it is loaded: every agent above except `rutter:refuter`, which only meridian
spawns. This was verified end to end against an installed plugin at 1.0.0:

- with convoy loaded, `subagent_type: general-purpose` is **refused** with the
  guard's message;
- with convoy loaded, `subagent_type: rutter:scout` is **allowed**;
- in a session where convoy was never loaded, an ordinary spawn is **unaffected**.

The guard is scoped to convoy being loaded, so enabling this plugin does not
gate agent use elsewhere in your session. Note that `claude plugin details`
reports `Hooks (0)` for this plugin — it counts plugin-level hooks declared in
`hooks/hooks.json`, and does not see a hook declared in a skill's frontmatter.
The guard still runs.

`rutter:verifier` joined the roster in 1.1.0. That change was checked against the
guard script itself — a `rutter:verifier` spawn passes; `rutter:refuter`, a bare
`verifier` and `general-purpose` are refused — and the end-to-end run against an
installed plugin was not repeated for it.

### The stop check

convoy also declares a `Stop` hook of type `prompt`. When a turn is about to
end, a model reads the last message and is told to refuse the stop if it ends on
a summary or an offer to continue while an unblocked route item is still open,
and to allow it when the message shows a closed-out map, a question for you, a
reported block, context near its limit, or no convoy at work, and whenever it
cannot tell. It runs nothing and reaches nothing.

What was observed, in three headless runs against the plugin loaded with
`--plugin-dir` (Claude Code 2.1.346), from the debug log:

- it **registers** when convoy loads ("Added session hook for event Stop");
- it **fires** at the first turn end, as one model call;
- each time, the model allowed the stop ("Prompt hook condition was met"), and
  Claude Code then **removed the hook** ("Removed session hook for event Stop").
  The two runs that worked a route ended four and three more turns after that;
  none of those was evaluated.

So the hook guards only until its first allow. Claude Code treats a session-scoped
`prompt` hook on `Stop` as a stop condition, the mechanism `/goal` is built on,
and clears it once the model judges the condition met. The hook sets no `once`;
that field only adds removal, and the hooks reference documents no field that
keeps a met hook registered. The spawn guard, a `command` hook registered the
same way, stayed active for the whole run. Treat the hook as a check on the
first turn end only: what keeps a convoy going after that is the skill's own
rule against ending a turn on a summary, which is prose, not a control.

That it **refuses** a stop has not been observed: no run reached a turn end the
prompt should refuse while it was still registered.

The model call ran on the session's own model in all three runs, not a small
one: the hook names no `model`, and Claude Code chose the session's. Its cost
is one call of that model per convoy session.

### Running unattended

convoy is designed to work a whole route with nobody watching. Before doing that
on a repository that matters, know that `rutter:builder` edits files and runs
your repo's commands, and that nothing here pushes unless you ask.

convoy and transit keep a run log — each agent's brief and report — in
`.rutter/` at the repository root, and write `.rutter/.gitignore` holding `*`
so git ignores the folder. They write nothing under `.claude/`, which Claude
Code refuses to write without a person to approve it, and never edit your
`.gitignore` or anything under `.git/`.

transit's workflow template passes `afk-settings.json`, which sets
`permissions.denyInsteadOfPrompting`: a tool call that would have waited on a
permission prompt is denied instead, so a run with nobody watching fails closed
on that call rather than hanging on it.

