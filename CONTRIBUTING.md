# Contributing

Thanks for considering a contribution to `rutter`. It is a small plugin of four skills — `meridian`, `transit`, `convoy`, `voyage` — and the agents they spawn.

## Before you start

- **A skill produced a bad result?** Open an issue with what you asked for, which skill ran, and where it went wrong. For meridian: which movement it ran (divergence, convergence, or both), and the fault — a decision resolved without a recommendation, a dead idea silently dropped, a route item with no decision behind it. For transit and convoy: the ticket or map, and the step that failed. For voyage: the orders you gave, and the limit it passed or the claim it could not support. This is the highest-value kind of report here.
- **Proposing a change to a flow?** Open an issue describing the gap. Each skill's order of phases and its boundary are deliberate — meridian never implements, transit works one ticket, convoy needs a map, voyage never passes an order. If you propose to change one, explain why the existing structure does not already cover your case.
- **License or copyright holder:** don't change without asking first.

## Making a change

1. Fork and branch from `main`.
2. Keep edits inside the skill, agent or reference the change is about.
3. Keep the content generic: no project name, package manager or tracker product. Run `bash scripts/lint-vocabulary.sh`; it must print `rutter lint: clean`.
4. Preserve the honesty rules: ruled-out paths stay named with kill reasons, recommendations name their main weakness, a figure that was not measured is written "not measured", and no skill fills in a limit the owner did not give.
5. Add a line under the next version in `CHANGELOG.md`. Releases are cut by the Release workflow only; see `AGENTS.md`.

## Questions

Open an issue. There's no separate chat or forum for this project.
