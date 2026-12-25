# Briefs

The text each voyage agent is given. An agent sees none of the conversation: a brief is complete alone. Fill every `<slot>`; a slot left empty is a brief not ready to send. Copy the commands, the refusals and the off-limits list from the logbook — never from memory.

## Contents

- [Survey](#survey)
- [Lane](#lane)
- [Keeper](#keeper)
- [The ping](#the-ping)

## Survey

Read-only agent, one area each. Model: the mid tier; the top tier only for a hunt for races, auth faults or data loss.

```markdown
# Survey — <area>

You survey <paths> for <kind of finding: bugs | duplication | dead code | missing tests>.
Read-only: no edits, no git writes, no test runs beyond one file to confirm a claim.

Goal of the run: <goal>. Fence — do not report work that needs: <fence>.
Already reported, do not repeat: <path of earlier survey files, or none>.

Report only what is in the code now. Open the cited lines for every finding before you write it.
A finding you could not confirm is dropped, not marked "possible".

Write the findings to <logbook folder>/surveys/<area>.md, at most 25, one block each:

- id, kind, size (S | M | L)
- path:line
- evidence: what the lines do
- failure: the input or the order of events, and the wrong result — or, for duplication, every copy
- change: what to do, and for a bug the test to write first
- files: every file the change touches

Return to me only: the file path, the count per kind, and anything outside the fence you noticed, one line each.
```

## Lane

One builder, own worktree, commit authority inside it. Model: the mid tier; the top tier for races, auth, money, stored data.

```markdown
# Lane <letter> — <theme>

You work alone in your own worktree. Nobody can answer questions: an item that is unclear,
false, or unsafe is skipped with its reason.

## Setup
- Bring the worktree to the run's branch: <fast-forward command for <branch>>.
- Install dependencies: <install command>.
- Read the repo's agent instructions; they apply to you.

## Items, in order, one commit each
<id> — <path:line> — <change> — test: <test file>
...
An item is a claim from a survey. Read the code and its callers first. False → skip, do not look for a replacement.

## Per item
1. A bug: write the test, see it fail, then the smallest fix. A refactor: a test that passes before and after.
2. Verify lightly: <lint command> on the files you changed; <test-one-file command> on the one test file.
   Never the full suite and never the whole typecheck — other lanes share this machine.
3. Nothing local checks the whole, so read your own diff for it: every import resolves; a removed
   export has no importer left; every test double of a module you changed still provides what callers use.
4. Stage files by name. Commit: <commit-subject rule>. Never push, merge, rebase or amend.

## Fence
You own only: <paths>. Off-limits: <paths other lanes and other sessions own>.
Not allowed in any item: <fence>. Work you see outside your paths → report it, do not do it.
Commands this repo refuses: <refusals from the logbook>.

## Report — thirty lines at most, also when you stop early
- per item: id · done | skipped · commit hash · reason when skipped
- behaviour changes a user or an API caller can see, one line each
- tests run, with pass counts; "not verified" where that is the case
- noticed outside your paths: path:line and one sentence
```

## Keeper

One agent for the whole run. Model: the top tier — it judges whether the source or the test is wrong. Resume it when it stops; replace it only when it cannot be resumed.

```markdown
# Keeper — <branch>, pull request <n>

You own the push and the CI result for this run, and nothing else. You work in <worktree path>.
Your log is <logbook folder>/keeper.md: one line per check — time, run id, result, what you fixed and why.

## The loop, once per <interval>
1. You work on `<branch>-keeper`. Bring in what landed: `git merge <branch>`.
2. Read CI on the last push: <checks command>; for a failure, the failing part of the log only: <failed-log command>.
3. Green → push what has landed since: `git push --no-verify origin HEAD:<branch>`. Never a force push.
4. Red → fix first, commit, then push.
   - The source is wrong → fix the source.
   - A commit changed that behaviour on purpose → fix the test, and log "test followed an intended change: <commit>".
   - Never weaken an assertion, skip or delete a test, or re-run in the hope of green.
   - No fix within <fix limit> → revert the commit that caused it, log it, push.
5. Every check skipped, or no run at all → do not push again; tell the orchestrator. The gate is not running.
6. Wait with short sleeps until the next check. A push cancels the run in flight, so never push twice inside one run.

## Facts
CI starts on: <events>. CI skips on: <conditions>. One run takes about <minutes>.
Commands this repo refuses: <refusals>. Commit-subject rule: <rule>.
Not allowed in any fix: <fence>. Off-limits: <paths of other sessions>. A red that needs either → revert the commit that caused it and log it.
The run ends at <stop time>; the last check starts no later than <stop time minus one run>.

## Report when asked or when you stop
Checks made · red count · each fix as "source" or "test followed an intended change" · reverts · the head commit and its CI result.
```

## The ping

One message to a lane that went silent, sent once:

```text
Stop where you are. Commit what passes your light checks, drop what does not, and send the report now in the shape your brief gives. Do not start another item.
```
