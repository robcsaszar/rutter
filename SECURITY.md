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
`tools:` line is. The skills that spawn a read-only agent compare
`git status --porcelain -uall` before and after it and discard the output of one
that wrote.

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

convoy also declares a `Stop` hook of type `prompt`. While convoy is loaded, each
time the session is about to end a turn, a model reads the last message and
refuses the stop if it ends on a summary or an offer to continue while an
unblocked route item is still open. It allows the stop whenever the message
shows a closed-out map, a question for you, a reported block, context near its
limit, or no convoy at work, and whenever it cannot tell. It runs nothing and
reaches nothing; it costs one small model call per turn end. `claude plugin
validate` lists it as registered; that it fires from an installed plugin has
not been verified end to end, as the spawn guard was.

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

