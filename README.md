<p align="center"><img src=".github/meridian.png" width="400" alt="rutter banner"/></p>

# rutter

Plan a body of work, then sail it. Four skills that share one vocabulary: **meridian** charts, **transit** works one ticket, **convoy** works the whole route, **voyage** runs unattended toward a goal when there is no map.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A Claude Code plugin for taking an idea from "I don't know what shape this is" to shipped work — through a durable map of decisions that outlives any single session, and a route of tracer-bullet tickets an agent or a person can pick up.

## Installation

### Marketplace

    /plugin marketplace add robcsaszar/rutter
    /plugin install rutter@rutter

### npx skills

    npx skills add robcsaszar/rutter

Installs all three skills: the plugin manifest declares them, so they are discovered wherever they sit in the tree.

### Try it without installing

    claude --plugin-dir /path/to/this/repo

## The three skills

| Skill | Use it when | It stops when |
|---|---|---|
| **meridian** | You need a plan. An idea, a feature, a bug, or a brainstorm that has no shape yet. | The route is charted and the first move is named. It never implements. |
| **transit** | You want one ticket worked. | That one ticket is resolved and recorded. Never two in a run. |
| **convoy** | You want the whole route worked without stopping, and you are leaving. | The route is complete, reviewed, and audited. |
| **voyage** | You are leaving for hours, there is no map, and you can state a goal, a KPI, a stop time, a fence and a lane cap. | The first limit is reached: the KPI, the stop time, the spend ceiling, or work that no longer pays for its tokens. It never merges without your grant. |

**The handoff rule: one ticket goes to transit, a whole map goes to convoy, a goal with no map goes to voyage.** meridian charts and hands over; it implements neither.

## A first map

Ask for a plan in your own words — you do not need to name the skill:

> I want to add per-device session revocation but I don't know the right shape. Chart it.

meridian takes bearings, and if the way is fogbound it runs a divergence pass where weak ideas die in the open. It then sweeps the work breadth-first and puts the open decisions to you in rounds, each with a recommendation and that recommendation's main weakness. Answered decisions land in a decision log; killed paths stay on the chart with their kill reasons. A decision that only a migration, a contract change or a rewrite could undo is marked one-way, and its recommendation has to survive an independent attempt to disprove it before you are asked. A choice that changes neither what gets built nor what you see is not put to you at all: it is logged as an internal choice with its reason, and listed for you before the route is charted.

By default the map is a file at `plans/<slug>.md`. A tracker is used only when you configure or name one — never inferred from the fact that your repo has issues. To persist the choice, add a `## Planning` section to `AGENTS.md` or `CONTEXT.md`.

When the frontier is empty, meridian shows you what closed and every internal choice it made, and waits for your accept. Then it confirms the seams with you, slices the work into tracer bullets, and names the first move. Each route item lists the file locations the map's findings established, with the commit they were read at, so a later session can tell which ones may have moved. Then hand it to transit or convoy.

## Vocabulary

Every ticket carries one type label, and tasks and route items also declare a mode. All three skills read the same definition, in [`references/vocabulary.md`](references/vocabulary.md):

| Label | Means | Resolved by |
|---|---|---|
| `meridian:decision` | Only you can answer it | You, in conversation |
| `meridian:scout` | Evidence answers it | An agent, alone |
| `meridian:prototype` | Only a throwaway artifact settles it | You, reacting to it |
| `meridian:task` | Nothing to decide; work that must happen first | Declared |
| `meridian:slice` | A route item | Declared |

`mode:agent` may be taken unattended. `mode:human` needs hands, eyes, or access an agent lacks. On a `plans/` file there are no labels: the type is the Frontier table's Type column and the mode is an `[agent]` or `[human]` marker.

## Agents

The plugin ships the agents the three skills spawn, each with a pinned model, effort and tool list:

| Agent | Does | Spawned by |
|---|---|---|
| `rutter:scout` | Finds where something is; returns paths and lines, never an answer | all three |
| `rutter:verifier` | Checks that a cited path and line still hold what a claim says they hold; quoted text is matched by a local script, described lines are read | all three |
| `rutter:builder` | Implements one briefed route item, test-first. The only agent that edits code | transit, convoy |
| `rutter:reviewer` | Tries to break committed work | transit, convoy, voyage (risk lanes only) |
| `rutter:refuter` | Tries to disprove one claim or recommendation before it is put to you | meridian |
| `rutter:drill` | Attacks every option on a judgment from one assigned angle | convoy |
| `rutter:auditor` | Audits every surface a map touched, in one pass | convoy |
| `rutter:sweeper` | Applies an exact list of renames to a doc tree | convoy |

They resolve **only** by their namespaced name. A project-level agent of the same bare name coexists rather than overriding, so dropping your own `builder.md` into `.claude/agents/` will not change what these skills spawn.

## Your build commands

Nothing here hardcodes a package manager. Each skill resolves your repo's commands at the start of a run, in this order: a `## Commands` block in `AGENTS.md` or `CONTEXT.md`, then discovery from `package.json`, `Makefile`, `pyproject.toml`, `Cargo.toml`, `go.mod` or a `justfile`. A repo with none of those has no verification signal, and the run says so rather than inventing one. See [`references/commands.md`](references/commands.md).

## Known limits

- **convoy works a GitHub-issues map only.** Its commits close issues by `Closes #<n>` trailer and it files new work as sub-issues. On a `plans/` file or Jira it stops before writing anything and says so; transit works such a map one route item per run.
- **transit and convoy write a `.rutter/` folder** at the repository root: the brief each agent was given and the report it returned. It carries its own `.gitignore` holding `*`, so git ignores it without any change to yours; a resumed convoy reads it, so delete it only once the map is closed out.
- **voyage spawns general-purpose agents, not the roster.** Its builders commit in their own worktrees and its keeper pushes; the roster's builder never commits. It pushes with `--no-verify` because CI is its gate, and says so before you leave. It writes `.rutter/voyage/<slug>/` and, when work is left, commits one handoff file under `plans/`.
- **The map shape check needs `node`.** It is one dependency-free script. On a machine without it the skills say the check did not run; they do not report the map as clean.
- **The verifier's claim check uses `node` when it is there.** `bin/verify-claims.mjs` is one dependency-free script (Node 18+) that matches quoted text exactly; it makes no network call and writes nothing. Without `node`, `rutter:verifier` checks every claim by reading and its report says `SCRIPT: not run`.
- **Distribution through claude.ai organization settings is unsupported**, because that channel forbids the `bin/` directory the guard and the claim check ship in.
- **`rutter:drill` and `rutter:refuter` can fetch web pages and run shell commands.** That combination is a prompt-injection path; it is a deliberate trade, and [`SECURITY.md`](SECURITY.md) explains how to remove it. That file also states exactly what each agent can reach.

The rest of my skills and agents are listed at [nhg.design/skills](https://nhg.design/skills).

## License

[MIT](LICENSE) © Rob Csaszar
