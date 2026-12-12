# Route session shapes

Loaded in Phase 4. The spec shape, the slicing rules, the route item body, and the check on its Known locations.

## Spec shape — `plans/<slug>/SPEC.md`

Written only when Bearings demanded a spec or the Route will exceed a handful of items. Synthesis of the Decision log, not a new interview. Use `CONTEXT.md` vocabulary; respect ADRs in the area.

- **Problem statement** — the problem from the user's perspective.
- **Solution** — the solution from the user's perspective.
- **User stories** — a long numbered list, `As a <actor>, I want <feature>, so that <benefit>`, covering every aspect.
- **Implementation decisions** — modules built or modified, their interfaces, schema changes, API contracts, specific interactions, architectural choices. No file paths or code; they rot. Exception: a prototype-derived snippet that encodes a decision more precisely than prose — a state machine, reducer, schema, type shape — trimmed to the decision-rich part and marked as prototype-derived.
- **Testing decisions** — what makes a good test here (external behaviour through public interfaces, never internals), which modules are tested, prior art in the repo's tests.
- **Out of scope** — what this spec deliberately excludes.
- **Further notes** — anything that fits nowhere else.

## Seams

A seam is the public boundary tests observe behaviour at. Prefer existing seams to new ones, the highest seam possible, as few as possible — the ideal number is one. Confirm the seams with the user before slicing; route items name theirs so transit drives test-first work there without renegotiating.

## Slicing rules

- A **tracer bullet** cuts a narrow but complete path through every layer it touches — schema, API, UI, tests — never a horizontal slice of one layer.
- A completed slice is demoable or verifiable on its own.
- A slice fits one fresh context window.
- Prefactoring comes first: make the change easy, then make the easy change.
- A **wide refactor** — one mechanical change (rename a column, retype a shared symbol) whose blast radius fans across the codebase so no slice can land green — is sequenced **expand → migrate → contract**: add the new form beside the old; migrate call sites in batches sized by blast radius, each batch its own item blocked by the expand; delete the old form in an item blocked by every batch. If even batches cannot stay green alone, they share an integration branch and all block one integrate-and-verify item.

## Quiz before publishing

First check each item silently: can its first failing test — the behaviour asserted at its seam — be written from the item text alone? A declarative item (a config row, a label, a re-export) instead names the command that shows it took effect. An item that fails the check is shown in the quiz with what is missing; the rest are not singled out.

Present the breakdown numbered — Title · Blocked by · What it delivers — and ask: is the granularity right (too coarse, too fine)? does each blocking edge genuinely gate? what should merge or split? Iterate until approved.

## Route item body

Published in dependency order, blockers first, as `meridian:slice` child items with `mode:agent`, or `mode:human` where the item needs manual testing, design judgment, or access an agent lacks.

```markdown
## Parent

[map name](url)

## What to build

<the end-to-end behaviour this item makes work, from the user's perspective — not a layer-by-layer list>

## Acceptance criteria

- [ ] <checkable criterion>

## Blocked by

- <route item name (link)>, or "None (can start immediately)"

## Seams

<where tests sit — confirmed above>; first test: <the behaviour asserted there> | none — declarative; shown by <command>

## Known locations

- <path:line> @<sha> — <what is there> — from: <finding source>

<or "None established.">

## From decisions

- <decision ticket name (link)>
```

**Known locations** is the one place a path belongs. An entry is admitted only from a finding the map records — a closed `meridian:scout` ticket, a prototype, or an orchestrator read written into the Decision log or a ticket comment — and names that source on its line; an unrecorded read cites nothing and is not admissible. Keep it to the handful of entries that save a builder a rediscovery, never an inventory of the module.

An entry cites one line, never a range: a block is cited by the line that opens it. The path is authoritative; the line is a hint that rots on the first edit above it. The `@<sha>` is the commit the finding read, so `git diff --name-only <sha>..origin/main -- <path>` tells a later session whether the entry can have moved; an entry without one stays valid. The list is a pointer set, not a contract: the implementer verifies each entry before editing, and one that has moved is corrected on the ticket rather than treated as a blocker. It is the raw material for a builder brief's **Background (verified — trust this)** block (`${CLAUDE_PLUGIN_ROOT}/skills/convoy/references/briefs.md` § Implement), not a replacement for it, and it never excuses a `rutter:scout` spawn when the item's file set is still uncertain.

No code snippets outside the prototype-derived exception above, and no paths in **What to build** or **Acceptance criteria** — those rot. Spikes deferred from experiments keep their place in the order. Never close or modify the parent map's tickets from a route item.

## Checking Known locations

Before publishing, one `rutter:verifier` spawn takes every item's entries, briefed in the verifier's own input format — one claim per line, `<id> <path>:<line> — <text> @<sha>`:

```text
Repo: <repo path>. Verify these claims:
1 src/store.js:3 — `export function load(file) {` @<sha>
2 src/store.js:9 — the save function's write to the target file @<sha>
```

Text wholly inside one pair of backticks is literal — copied from the file exactly, and matched by the verifier's script; anything else, a quoted span inside prose included, is a description the verifier reads. The entry's `@<sha>` moves to the end of the claim line. A range (`path:3-7`) or an `@<sha>` before the dash is not a claim line: the script answers it `UNSURE — not a claim line`, and the verifier is left to rewrite the brief. The tree is checked as it is now, so the brief carries no `check at <sha>`. CORRECTED fixes the entry's line, REJECTED drops the entry.
