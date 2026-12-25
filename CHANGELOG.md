# Changelog

All notable changes to this project are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning follows [SemVer](https://semver.org/).

## [1.2.0] - 2026-12-26

### Added

- **voyage**, a fourth skill: a long unattended session toward a goal, with no
  map. The invocation gives five orders — goal, KPI, stop time, fence, lane cap
  — and the skill asks for any that is missing before the owner leaves; it
  never fills one in. Read-only surveys find the work, builders in their own
  worktrees make one commit per item with light checks only, and CI is the
  gate: one keeper agent is the only one that pushes, once per interval, and
  fixes a red run before the next push. A sounding after each wave records the
  KPI gained per million tokens; two waves under half of the best wave end the
  surveying. It ends with a ready pull request, never a merge without a grant,
  and a handoff file when work is left.
- Ported from the origin project after one overnight run there: 199 commits in
  one pull request. The rules come from what broke in that run — fifteen
  builders that each ran the full suite, a machine that slept, working files
  lost with a temp folder, a draft pull request whose checks all skipped.
- The gate is proved with a small in-fence change that the workflow's path
  filter matches, and a run must start within five minutes; the closing
  window before the stop time is one hour, or two CI runs plus fifteen minutes
  when that is longer; a repo that refuses `--no-verify` is pushed with hooks
  on.
- No eval case ships for voyage yet. In the origin project three planning
  scenarios scored 16 of 16 expectations with the skill against 9 of 16
  without, one run per arm, graded by the author; that is a quick check, not a
  benchmark.

### Changed

- `AGENTS.md` and `CONTRIBUTING.md` describe the plugin as it is: four skills,
  their boundaries, and the lint a change must pass.

## [1.1.1] - 2026-12-13

Three follow-ups to 1.1.0.

### Changed

- transit's gate 7 briefs its `rutter:verifier` spawn one claim per line in the
  verifier's input format, `<id> path:line — <text> [@<sha>]`, by the rules in
  meridian's § Checking Known locations: text wholly inside one pair of
  backticks is literal, anything else a description, one line and never a
  range. It had named the spawn without saying how to write the claims.
- `SECURITY.md` says what the read-only check covers: the repository's working
  tree. A write outside the repository, such as under `/tmp`, and an edit to a
  file that was already dirty are not seen. What limits a read-only agent is its
  `tools:` line and your permission settings; in a live run a reviewer's four
  attempts to write a probe script under `/tmp` were stopped by the session's
  tool allowlist.
- The shipped convoy eval case, `judgments-resolved-not-parked`, is re-measured
  on its GitHub-issues prompt: 0.92 ± 0.10 with the plugin against 0.04 ± 0.08
  without, +0.88, at n=10 per arm on 2026-12-13 with a `sonnet` judge.

## [1.1.0] - 2026-12-12

Ports what the origin project learned in the eleven weeks since 1.0.0. Each
change is translated into this package's conventions rather than copied.

### Added

- **`rutter:refuter`** — tries to disprove one claim or recommendation from
  primary source and returns SURVIVED, REJECTED or DOWNGRADED. meridian spawns it
  before a one-way recommendation is put to you.
- **`rutter:verifier`** — checks that a cited path and line still hold what a
  claim says they hold. meridian uses it on a route item's Known locations,
  transit on gate 7, convoy before it takes a recommendation on your behalf.
  It runs on `sonnet`: exact-text checks go to a script, so what is left to the
  model is reading whether a described construct is written on a line or only
  mentioned there, and a wrong reading sends a builder to the wrong line.
- `bin/verify-claims.mjs` — the claim check `rutter:verifier` runs once over all
  its claims. It matches quoted text exactly and returns VERIFIED, CORRECTED
  (the text is on one other line), REJECTED (the text or the path is absent) or
  UNSURE (the text is on several lines) per claim. A claim that only describes a
  line, or that mixes quoted spans with prose, comes back UNSURE with the line's
  text, for the verifier to settle by reading. A quote may itself hold backticks. Needs Node 18 or later; no dependencies, no network, no key, no file
  written. Without `node` the verifier checks every claim by hand. The file is
  new here, not vendored, so it has no entry in `.vendor-manifest.json`.
- **Internal choices.** A choice that changes neither what gets built nor what
  you see is no longer a ticket. The session decides it, logs it `Via I` with its
  reason and what would make it wrong, and lists it at the route gate, where you
  may reopen it.
- **One-way decisions.** A decision only a migration, a contract change or a
  rewrite could undo is marked, refuted before it is asked, and never taken on a
  recommendation alone by an unattended run.
- **The route gate.** Before meridian slices a route it restates the Destination
  and the closed decisions and waits for an accept.
- **Known locations** on every route item: `path:line @sha`, each naming the
  finding it came from, or `None established.` An entry cites one line, never a
  range. meridian checks them with one `rutter:verifier` spawn briefed in the
  verifier's own claim format, `<id> path:line — <text> @<sha>`, so the script
  can match literal text instead of answering `not a claim line`.
- `skills/meridian/scripts/validate-map.mjs` — a shape check for a map body or a
  route item body. Needs only `node`; without it the skills say the check did not
  run. It reports a Decision log or Frontier table split by a blank line — the
  rows past the break render as text — checks every row past it too, and warns on
  a Decision log row with no number. Its last line is always a verdict, `OK` or
  `REJECTED`, so a clean run is never empty output; the skills read that line.
- A fifth divergence move, **Verb hunt**, for work named as an artifact.
- `skills/transit/references/human-walk.md` — how transit walks a person through
  work only they can do, with secrets kept out of the conversation.
- `skills/transit/assets/afk-settings.json`, passed by the workflow template: a
  tool call that would wait on a permission prompt is denied instead.
- convoy records a **baseline** of failing tests as well as lint warnings, each
  suite run on its own, and reports **Gates** — ran, not run, or absent — and a
  spawn ledger at close-out.
- convoy declares a **Stop hook** told to refuse a turn ending on a summary while
  an unblocked route item is open. In headless runs it registers and fires once:
  Claude Code removes a session-scoped `prompt` Stop hook as soon as the model
  allows a stop, so it guards the first turn end only, and no documented field
  keeps it. That it refuses a stop is unverified. `SECURITY.md` gives what was
  observed.

### Changed

- Research is done by a researcher and only when the ticket blocks something or
  feeds a route item; `rutter:scout` returns locations and nothing else.
- transit's gate 7 has a method: a fact cited `@sha` stands when nothing it cites
  changed since; the rest go to the verifier.
- Acceptance is checked against a command the orchestrator ran, never an agent's
  own MET line. A route item's pull request carries a Gates section.
- An unattended transit works through an ordinary obstacle, and comments once —
  rather than claiming — when a ticket needs something the runner lacks.
- convoy's gate reverts an item whose builder edited an old assertion without
  naming it, saves a reverted attempt as a patch, and treats a second failure as
  a mis-sliced item.
- Agent reports are bounded in lines rather than tokens. The builder, reviewer
  and refuter are told why a path appended to a test command that chains several
  suites runs all of them, and that a run collecting zero tests checked nothing.
- The read-only check — `git status --porcelain -uall` before a read-only agent
  and after it — takes its second snapshot the moment the agent returns, before
  its output is read or the orchestrator writes outside the run log, in transit
  and convoy alike; convoy's had waited for the next gate, after its own writes. meridian
  runs the same check around its `rutter:scout`, `rutter:refuter` and
  `rutter:verifier` spawns, which it did not before.
- convoy resolves the workspace first and stops before any write on a map that
  is not on GitHub issues, naming transit as the way to work it. It had said
  "GitHub-issues workspace only" without checking, and a run on a `plans/` map
  improvised substitutes for the trailers and sub-issues it relies on. The two
  convoy eval prompts now present a GitHub-issues map; the shipped case's
  measurement was taken on a `plans/` map and has not been re-run.
- The spawn guard admits `rutter:verifier`. `rutter:refuter` is outside convoy's
  roster by design.
- `SECURITY.md` covers both new agents and the script the verifier runs. `rutter:refuter` holds a shell and
  WebFetch, the same pair as `rutter:drill`, and the known risk names both.

### Fixed

- The run log moves from `.claude/log/` to `.rutter/log/` at the repository
  root. Claude Code refuses writes under `.claude/` with nobody there to approve
  them, even with an allow rule, so an unattended run could not write its briefs
  and lost the resume check that reads a brief with no report as UNKNOWN. The
  skills write `.rutter/.gitignore` holding `*`, which keeps the folder out of
  every commit without editing your `.gitignore` or anything under `.git/`.
- The GitHub frontier query read every map's tickets, because it searched the
  repository by label. It now reads the map's own sub-issues.
- A pull request closing several route items linked only the first. Each item now
  gets its own `Closes #n` line.

## [1.0.0] - 2026-09-23

The package becomes **rutter**: a plan-to-done pipeline in one plugin, rather
than a single planning skill. The repository is renamed to match; GitHub's
permanent redirect keeps existing clone URLs and release links working.

### Added

- **transit** — works one ticket on a map and stops. Never two crossings in a run.
- **convoy** — sails a whole route unattended, in waves, under one orchestrator
  that owns every gate and commit.
- **Six agents**, each with a pinned model, effort and tool list: `rutter:scout`,
  `rutter:builder`, `rutter:reviewer`, `rutter:drill`, `rutter:auditor`,
  `rutter:sweeper`. They resolve only by their namespaced name.
- `references/vocabulary.md` — the single definition of every `meridian:` and
  `mode:` label, read by all three skills so it cannot drift between them.
- `references/commands.md` — how a repository's build, test and lint commands are
  found: a declared `## Commands` block, else discovery from package.json,
  Makefile, pyproject.toml, Cargo.toml, go.mod or a justfile, else a stated
  absence. Nothing in this package names a package manager.
- `references/design-authority.md` — the same ladder for design review. A declared
  row may name a skill, which is how a repository plugs its own design skill into
  the audit without this package knowing about it.
- `bin/guard-agent.sh` — convoy's spawn guard, restricting unattended runs to the
  roster. Verified end to end: a non-roster spawn is refused, a roster spawn is
  allowed, and a session that never loads convoy is unaffected.
- A source-consistency lint and CI workflow covering vocabulary drift, hardcoded
  build commands, bare agent references, origin-project residue, and version
  parity.
- An eval suite runnable with `claude plugin eval`. Three cases ship, each
  measured at 10 runs per arm with a delta larger than its spread. Five are
  quarantined with the data that disqualified them.
- `SECURITY.md` now states what each agent can reach, and that a constraint
  written in an agent's prose is not an enforced control.

### Changed

- **meridian names both exits.** One ticket goes to transit, a whole map goes to
  convoy. It charts and hands over; it implements neither.
- Ticket labels are `meridian:*` and modes are `mode:agent` / `mode:human`,
  replacing `plan:*` and `ready-for-*`.
- The audit agent no longer requires a design skill this package does not ship.
  It degrades to whatever authority a repository has, and says which checks ran.
- Agent capabilities narrowed to what each one uses: the audit agent and the doc
  renamer lost shell access they never invoked, so their "read-only" and
  "never commits" claims are now structural rather than aspirational.

### Fixed

- Shell scripts are pinned to LF. A CRLF shebang would have made the spawn guard
  a no-op on Linux and macOS — silently, since a hook that cannot run blocks
  nothing.

## [0.4.0] - 2026-09-04

### Added

- Ticket **mode**: judgment and experiment are HITL by type, research AFK by type; task and route tickets declare theirs with a second label, `ready-for-agent` or `ready-for-human`, so an unattended run can tell what it may take. Tracker references create the two mode labels and carry the convention (local markdown uses `[agent]` / `[human]` markers).
- Phase 3 runs the breadth-first sweep as grilling-style **rounds** (numbered candidates, recommended answer with its weakness, one round per frontier); an answered candidate goes straight to the Decision log instead of becoming a ticket. Terms are sharpened into `CONTEXT.md` as they land; ADRs only when hard to reverse, surprising, and a real trade-off.
- Phase 4 becomes spec → seams → tracer-bullet slices → quiz → publish, with the spec shape, slicing rules (prefactor first, expand → migrate → contract for wide refactors), and route item body in `references/route.md`. Route items carry Parent / What to build / Acceptance criteria / Blocked by / Seams / From decisions.
- Bearings gains **Consult** (skills every session loads) and **Preferences**.
- Resume handles deferred-only frontiers, stale `plans/` maps on a tracker workspace, and new scope brought to a live map.

### Changed

- The workspace ladder no longer infers a tracker from repo signals. The default is `plans/<slug>.md` (local markdown, no confirm); a tracker is used only when persisted in `CONTEXT.md`/`AGENTS.md` or named by the user, and repo signals are mentioned once as an alternative.
- The **work session** (formerly Phase 3b) moves to the companion skill **transit**, which claims one ticket, resolves it by label, records and ripples. Meridian charts and routes; it never resolves a non-research ticket. Description, Sessions, and NEVER rules updated to match.
- Research findings are recorded per the tracker doc's Resolve and close; a finding that implies a decision becomes a judgment ticket, never a decision.
- Phase 2 degraded mode: a missing divergence reference ends the session with the fog symptom recorded instead of running a condensed table inline.
- Map sections and Phase 4 steps defer to the template and `references/route.md` rather than restating them.

### Removed

- The inline degraded-mode divergence table.
- The `Execution` Bearings field (nothing consumed it).

## [0.3.0] - 2026-09-01

### Added

- Workspace resolution ladder: persisted `## Planning` section in `CONTEXT.md` (else `AGENTS.md`) → user-named tracker → inference from repo signals (`.github/ISSUE_TEMPLATE/`, open issues on the GitHub remote, Jira keys in commits, existing `plans/`) → local markdown. Rungs after the persisted one confirm before the first write and offer to persist the choice so later sessions skip the step.
- Per-tracker operation references under `references/trackers/` — `github-issues.md`, `jira.md`, `local-markdown.md` — each covering the same seven operations (create map, create ticket, wire blocking, claim, frontier query, resolve and close, graduate fog) so SKILL.md stays tracker-agnostic.
- Label scheme `plan:map`, `plan:judgment`, `plan:research`, `plan:experiment`, `plan:task`, `plan:route`, with an ask-before-reusing guard for pre-existing `plan:` labels.
- Fourth ticket type, **task**, for work that must happen before a decision is possible; tiebreaker against experiment (resolves a decision vs. enables one).
- Claim convention (assignee) and native blocking relations so the frontier is visible in the tracker's own UI. The GitHub issue-dependencies endpoint (`issues/<n>/dependencies/blocked_by`) could not be exercised from the release session, so `github-issues.md` keeps the `Blocked by:` body-line fallback documented alongside it for plans where the endpoint is unavailable.
- "No fog, no map" escape hatch in Phase 1 for efforts that fit one session.
- Fixed shape for judgment questions: numbered title, body with 2–4 options, recommendation with its main weakness.

### Changed

- Sessions now come in three kinds — chart, work, route — and a session resolves at most one non-research ticket. Phase 3 is split into 3a (chart the frontier, create and wire tickets, stop) and 3b (claim one ticket, resolve, ripple, name the next, stop). Previously one session looped until the frontier was empty.
- The map is an index, not a store: decisions live on their tickets and the map gists and links; on a tracker the Frontier section is populated by query, never listed in the body.
- `assets/PLAN.template.md` gains a Tracker field, a Claimed by column, and the T type.
- Description rewritten to name the tracker as the map's home and add work-session triggers.
- All skill files normalized to LF line endings.

### Removed

- Silent fallback to `plans/<slug>.md` when instruction files did not name a tracker.

## [0.2.1] - 2026-08-29

### Changed

- Negative triggers in the description corrected: interrogating shipped work now points at `socratic` (was a stale sibling name), and a new negative trigger points session-conduct reviews at `retrospective`. Planning behavior is unchanged.

## [0.2.0] - 2026-08-06

### Added

- Quantified kill-rule expectations for each divergence move (Forced stimulus, Purpose climb, Provocation, Flip hunt) — the abandonment rule now has a concrete fail/survivor rate to check a suspiciously-clean pass against, not just a qualitative one.
- Degraded-mode fallback in Phase 2: if `references/divergence.md` is missing or unreadable, a condensed inline core loop for all four moves lets divergence still run instead of blocking.

## [0.1.0] - 2026-08-06

### Added

- Initial release: meridian skill.

[1.2.0]: https://github.com/robcsaszar/rutter/releases/tag/v1.2.0
[1.1.1]: https://github.com/robcsaszar/rutter/releases/tag/v1.1.1
[1.1.0]: https://github.com/robcsaszar/rutter/releases/tag/v1.1.0
[1.0.0]: https://github.com/robcsaszar/rutter/releases/tag/v1.0.0
[0.3.0]: https://github.com/robcsaszar/rutter/releases/tag/v0.3.0
[0.2.1]: https://github.com/robcsaszar/rutter/releases/tag/v0.2.1
[0.2.0]: https://github.com/robcsaszar/rutter/releases/tag/v0.2.0
[0.1.0]: https://github.com/robcsaszar/rutter/commit/fd0d846d0cbbd299e190c41fdf4e94326d86d3f0
