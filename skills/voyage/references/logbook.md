# Logbook

The durable state of one voyage. It outlives a context compaction, a session restart and a machine that slept. Git holds the work; the logbook holds the intent. Where they differ, git wins.

## Contents

- [Folder](#folder)
- [The logbook file](#the-logbook-file)
- [Return](#return)
- [Report](#report)
- [Handoff](#handoff)

## Folder

```text
.rutter/voyage/<slug>/
  logbook.md      the file below
  briefs/         NN-<role>-<name>.md, one per spawn, never edited after the spawn
  surveys/        <area>.md, written by survey agents
  keeper.md       the keeper's log
```

Before the first file, write `.rutter/.gitignore` holding `*` when it is not there. The folder is never committed; the handoff is.

`<slug>` is two or three words from the goal, lowercase with hyphens.

## The logbook file

Update it after every landing, every sounding and every decision. Read it again before each wave.

```markdown
# Voyage — <slug>

## Orders
Goal: <owner's words>
KPI: <count> — counted by `<command>`
Stop time: <time>   Lane cap: <n>   Spend ceiling: <tokens | none>
Fence: <may touch> / <may not>
Merge grant: <no | the owner's words>   Gate: <ci | local — reason>

## Ground
Branch: <name>   Pull request: <n>   Base: <hash>
Commands: test `<...>` · test one file `<...>` · lint `<...>` · typecheck `<...>`
Refusals: <commands the hooks block, the commit-subject rule>
Off-limits: <paths of other sessions and of the owner>
CI: starts on <events>; skips on <conditions>; one run ≈ <minutes>; a merge starts <what>

## Phase
<phase now, and the next action in one line>

## Queue
| id | kind | files | lane | state |

## Lanes
| lane | agent id | worktree | branch | base | commits | report |

## Soundings
| wave | KPI now | gained | tokens | yield | branch taken |

## Decisions
Numbered. Each: the question, options lettered with the recommended one first and one reason.
Everything found outside the fence lands here.

## Dropped
<item or commit> — <reason>
```

## Return

The steps of Phase 5, in order.

1. No new lane. Running lanes get one message: commit or drop, then report.
2. Work left over → write the handoff of § Handoff to `plans/<slug>-handoff.md` and commit it on the branch; the keeper's last push carries it. It is the next run's Phase 1 queue.
3. Land the last commits. The keeper pushes and waits for CI on the head commit; the hourly interval does not apply now, the rule against a push inside a run does. A red it cannot fix in time → revert that commit, push, and log it.
4. Merge only with a merge grant in the orders, only when CI is green on the exact head commit, and only after reading the pull request's state again — another session may have merged or closed it.
5. Write the pull request body and the morning report. Follow § Report.
6. Touch only the worktrees in the logbook's Lanes table. Remove one only when `git status --porcelain` is empty there and each of its commits is logged as landed or dropped; keep and list every other one. Stop the keeper and the wake command.

## Report

Two texts at the end, for a reader who saw none of the work. Key points first, full sentences.

**Pull request body**, in this order:

1. Result — KPI reached against KPI ordered, and which limit ended the run.
2. Checks — CI's result on the head commit; what was verified only lightly; what was not run.
3. Behaviour changes, grouped by area, one line each. A refactor with no visible change is not listed here.
4. Refactors and deletions, as short lists.
5. Decisions — numbered, options lettered, recommended first, so the owner can answer `1A 2B`.
6. Assumptions the run made.

**Morning report**, in chat, at most fifteen lines: the pull request link and state; KPI reached against ordered; the limit that ended the run; spend in tokens and the yield of the last wave; the keeper's count of checks, reds and kinds of fix; worktrees kept and why; the decisions waiting; the handoff path when one was written.

State each figure as measured. A figure that was not measured is written "not measured", never estimated.

## Handoff

Written only when work is left. `plans/<slug>-handoff.md`, committed on the branch. The fence does not cover this file.

```markdown
# Handoff — <slug>

## State
What landed, and the pull request; CI's result is read there.

## Work left — ready to dispatch
Per lane: the items with path:line, the change, the test, and the files. Lanes share no file.
Lanes that must run alone, and after which others.

## Decisions waiting
Copied from the logbook.

## What this run learned about the repo
Only what the next run cannot read from the code: a CI condition, a hook refusal, a file every lane fights over, an area with nothing left to find.

## Not surveyed
Areas no survey covered.
```
