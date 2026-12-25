---
name: voyage
description: "Runs a long unattended session toward a stated goal, held by a KPI, a stop time, a scope fence and a lane cap, with no map needed. Use whenever the owner is leaving and wants work to go on without them — work overnight, an all-nighter, run unattended for hours, keep going until N commits or N features, no waiting for the owner, going to bed — even when no skill is named. Asks for every missing limit before the owner leaves. Don't use for a map or a ticket that already exists (convoy for a whole map, transit for one ticket), for charting a plan (meridian), for scan-driven single fixes, or for work that fits one attended session."
argument-hint: "[goal] kpi=... until=... fence=... lanes=N [spend=...] [merge=yes] [gate=ci|local]"
---

# Voyage

A voyage leaves port with orders and comes back with a logbook. The owner gives the orders and leaves; the orchestrator finds the work inside the fence, spends inside the limits, and reports what is true. Sibling to **meridian** (charts), **transit** (one ticket) and **convoy** (a whole map); a voyage needs no map.

**Use the full procedure when** the owner will be away for hours and the work is more than one session holds.
**Not for** work under about ten commits or with the owner present — do it directly, no lanes, no logbook.
**Cost:** tens of subagent runs; Phase 4 measures it.

## Orders

The invocation must give all five. One missing → ask for every missing one in a single message, before any work. No person to ask → stop and say which are missing. Never fill one in.

| Order | Is | Example |
|---|---|---|
| Goal | the result wanted, in the owner's words | "less duplication, more tests" |
| KPI | a count that means done, and the command that counts it | 100 commits in one pull request |
| Stop time | a clock time; the closing window before it is for Phase 5 only — one hour, or two CI runs plus fifteen minutes when that is longer | 07:00 |
| Fence | what the run may touch, and what it may not | no dependencies, no schema, no public API |
| Lane cap | most builders at one time | 5 |

Optional: a **spend ceiling** (tokens), a **merge grant**, a **gate** (`ci` by default, `local` when the repo has no usable CI).

The run ends at the first of: KPI met, stop time, spend ceiling, the yield rule of Phase 4, or no work left inside the fence. A missed KPI is a result to report, never a reason to pass a limit. When the orders are silent: pull requests only, never a merge; no deploy, no package publish, no dependency change, no data script, no force push.

The fence binds the work, not the run's own record: the handoff file under `plans/` is committed whatever the fence says, and the departure message tells the owner so.

## Phase 0 — Departure

1. Open the logbook. MANDATORY READ [`references/logbook.md`](references/logbook.md). It lives in `.rutter/voyage/<slug>/` at the repo root, never in a temp or scratch folder: a session restart empties those.
2. A logbook for this slug exists → resume: read it, reconcile with `git log` and `git worktree list`, continue at the phase it names. Git wins where they differ.
3. Fill the logbook's Ground section from the repo, every field: the resolved commands; each refusal a lane will meet in the hook and permission config; the paths of other sessions (`git worktree list`, open pull requests, uncommitted files in the main checkout), off-limits for the whole run.
4. Keep the machine awake for the whole window with the platform's own command; it needs power.
5. **Prove the gate.** Read the CI workflow files: what starts a run, what skips one (a draft, a branch prefix, an author, a path filter), what a merge to the default branch starts. Make the branch, push one small change inside the fence that the workflow's path filter matches — an empty commit can miss it — open the pull request **ready**, and wait at most five minutes for a run to start. Every check `skipping`, or no run → fix the cause now, or set `gate=local` and write why.
6. Tell the owner in one short message: the orders as understood, the gate, what the run will not do, how pushes are made, and that one handoff file may be committed. Then go; wait for a reply only when an order was missing.

Completion: logbook written with orders, commands, refusals, off-limits paths, the pull request number, and one CI run seen started — or `gate=local` with its reason.

## Phase 1 — Survey

Work the owner listed comes first; surveys fill the rest.

MANDATORY READ [`references/briefs.md`](references/briefs.md) § Survey. Spawn read-only survey agents, one per area, in one message. Each writes its findings to a file in the logbook folder and returns only the path, the count per kind, and one line for each thing seen outside the fence.

- An area is surveyed once per run. The next survey takes an area no report covers, or code the run itself changed.
- A finding is a claim: it enters the queue with `path:line`, the concrete failure or duplication, the change, and the files touched. No evidence → dropped.
- A finding outside the fence is not work; it goes to **Decisions** in the logbook.

Completion: a queue in the logbook where every item names its files, and no file is in two lanes.

## Phase 2 — Lanes

A lane is one builder in its own worktree with items whose files no other lane touches. Run at most the lane cap. Files every lane would touch (lockfile, root config, shared types, generated files) belong to the orchestrator.

MANDATORY READ [`references/briefs.md`](references/briefs.md) § Lane. Write each brief to the logbook's `briefs/` folder; the spawn prompt is "Read and execute" plus that path. Every spawn names its model: the cheapest tier that can do the lane.

Lane rules, in every brief:

- One commit per item, in its own worktree; never a push.
- Light verification only: the linter on changed files and the item's one test file. Never the full suite or the whole typecheck — lanes that each run the suite stall the machine and stop the run.
- Nothing local checks the whole, so the lane reads its own diff for what the suite would find (§ Lane lists what).
- The report shape of § Lane, also when the lane stops early.

Before each spawn, read the clock and the spend. Start no lane that cannot report before the closing window, or whose likely cost passes 80% of the ceiling. Set a timer for the start of the closing window; when it fires, go to Phase 5 whatever is running.

A lane that goes silent: read its worktree (`git log`, `git status`), then one ping with § The ping. Still silent → take its commits without a report and log "no report".

Completion: every lane has reported or is logged "no report", and its commits are listed in the logbook.

## Phase 3 — Landing

The orchestrator picks each lane's commits onto the run's branch, oldest first, one lane at a time. A conflict is resolved by reading both changes so both survive; never by taking one side whole. Before each landing, and before Phase 5 ends, `git merge <branch>-keeper`: the keeper's fixes live there until then.

**Gate `ci` — the keeper.** MANDATORY READ [`references/briefs.md`](references/briefs.md) § Keeper. Spawn one keeper at the first landing and keep it for the whole run: resume the same agent, so it remembers what it fixed. It cannot be resumed → spawn one replacement with the same brief plus the path of `keeper.md`, and log it. Never two at once.

- The keeper is the only one that pushes. The orchestrator and the lanes commit.
- Once per interval it reads CI on the last push. Green → push what has landed since. Red → fix first, then push. The interval is one hour, and never shorter than one CI run: a push cancels the run in flight.
- Pushes skip local pre-push hooks (`git push --no-verify`): a hook that runs the suite is the stall this method removes. The repo's rules or permissions refuse `--no-verify` → push with hooks on, and say so in the departure message.
- A red is fixed in the source, or in the test only when a commit changed that behaviour on purpose; the keeper logs which, and never weakens an assertion to get green.

**Gate `local`.** No keeper. With no lane running, the orchestrator runs the full gate once per wave. Green → push. Red → fix by the keeper's rules or revert the commit that caused it, then run it again. In Phase 5 and in every completion line, read "CI green" as "the full local gate green on the head commit".

The keeper reports that CI does not run → repeat Phase 0 step 5.

Lanes that touched auth, concurrency, money or stored data get one review over their landed commits by the reviewer agent the repo or plugin ships. None ships → a read-only agent on the top tier, given the commit list, the fence and the § Survey finding format. A confirmed finding is fixed as a queue item before Phase 5, or its commit is reverted. Other lanes get no review: CI is their check.

Completion: every reported commit is landed or logged as dropped with its reason; the keeper's log shows the last push and its CI result.

## Phase 4 — Sounding

After each wave, write one line in the logbook: KPI now, KPI gained, tokens spent by the wave (each agent's completion notice gives its count; say that the orchestrator and agents still running are left out), and the yield — KPI gained per million tokens.

Then decide, in this order:

1. KPI met, or the closing window has begun → Phase 5.
2. Spend at 80% of the ceiling → no new lane; land what runs; Phase 5.
3. Two waves in a row with a yield under half of the best wave → no new survey; finish the queue; Phase 5. What is left costs more than it gives.
4. Queue not empty → Phase 2. Queue empty → Phase 1. A survey that adds nothing, with no area left → Phase 5, reason "no work left".

Token rules for the whole run:

- Findings, briefs and reports live on disk; the orchestrator reads counts and the lines it must judge.
- No agent for work of a few tool calls, and none to check what CI checks.
- A lane's report is capped at thirty lines; a log is read from its failing part.

Completion: one sounding line per wave, and the reason for the branch taken.

## Phase 5 — Return

MANDATORY READ [`references/logbook.md`](references/logbook.md) § Return and follow its steps in order: stop new work, write the handoff, land and push, merge only under a grant, report, clean up only the run's own worktrees.

Completion: a ready pull request with CI's result on its head commit stated; the report shows the KPI reached against the KPI ordered; nothing is merged without a grant.

## NEVER

- **NEVER invent or widen an order**
  **Instead:** Ask before departure; after it, stop at the limit and report the true number.
  **Why:** The owner cannot object while away, and a guessed stop time or lane count reads as an order in the report.

- **NEVER pad the KPI**
  **Instead:** One commit is one change the owner would accept alone; when real work runs out, Phase 4 ends the run.
  **Why:** A count is reached falsely with split commits, renames and tests that restate config; the owner then reviews filler to find the work.

- **NEVER trust "no checks failed"**
  **Instead:** A gate has passed only when a run started, finished, and is green on the head commit.
  **Why:** A draft pull request or a filtered branch shows every check as skipped, and the run pushes for hours unchecked.

- **NEVER let two agents push, or push inside a CI run**
  **Instead:** The keeper pushes, once per interval.
  **Why:** Each push cancels the run in flight; with frequent pushes no run finishes and the branch is never known green.

- **NEVER act on a finding outside the fence**
  **Instead:** Write it under Decisions, with the options and a recommendation.
  **Why:** Surveys find tempting work — an unused dependency, a migration, a feature — that is cheap to do and costly to undo; the fence is what the owner chose on purpose.
