# AGENTS.md

## Mission

This repo publishes the `rutter` plugin for others to install: four skills (`meridian`, `transit`, `convoy`, `voyage`), the agents they spawn under `agents/`, and the shared references under `references/`. There is no build and no runtime of its own; the deliverable is what the plugin manifest loads. Judge changes by one test: would a stranger who installs this plugin into their own project get a correct, generically useful workflow out of it?

| Skill | Job | Boundary |
|---|---|---|
| `meridian` | charts a body of work into a map and a route | never implements |
| `transit` | works one ticket | never two in one run |
| `convoy` | works a whole github-issues map | never without a map |
| `voyage` | runs unattended toward a goal, with no map | never past an order, never a merge without a grant |

## Judgment boundaries

NEVER:
- Never let a skill cross its boundary in the table above — the handoff between skills is the design.
- Never let a skill invent a limit, a decision or a result the owner did not give: meridian's honesty rules and voyage's orders are the same rule.

ASK:
- Ask before adding a fifth skill, or moving a job from one skill to another.
- Ask before restructuring meridian's diagnose → diverge → converge → route flow or removing the honesty rules.
- Ask before changing the license or copyright holder.

ALWAYS:
- Keep every skill, agent and reference generic — it must read as guidance for any project, never tied to one codebase, package manager or tracker product. `bash scripts/lint-vocabulary.sh` checks part of this; run it before a commit.
- Refer to plugin agents by their namespaced name (`rutter:builder`) and to shared files through `${CLAUDE_PLUGIN_ROOT}`.

## Releasing

Releases are cut by the **Release** workflow (`.github/workflows/release.yml`), never by hand. It is a manual `workflow_dispatch` with one input, `tag`, and it releases the commit at the tip of the branch it is run on. Run it on `main`.

The workflow, in order:
1. Rejects a tag that is not `vX.Y.Z`, or that already exists.
2. Fails unless `version` in `.claude-plugin/plugin.json` and `plugins[0].version` in `.claude-plugin/marketplace.json` both equal `X.Y.Z`.
3. Takes the `## [X.Y.Z]` block from `CHANGELOG.md` as the release notes, and fails if there is none.
4. Creates the tag at the checked-out commit and publishes the GitHub release with those notes.

Nothing is created until every check passes, so a failed run leaves nothing to clean up.

To prepare a release, in one PR:
- Set the same new version in `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`.
- Add a `## [X.Y.Z] - YYYY-MM-DD` block at the top of `CHANGELOG.md`, and its `[X.Y.Z]: …` link reference at the bottom.
- Merge to `main`.

Then run the workflow on `main` with `tag=vX.Y.Z`, from the Actions tab (**Release → Run workflow**) or from a shell:

```sh
gh workflow run release.yml --ref main -f tag=vX.Y.Z
```

Afterwards, confirm the release exists and its notes match the changelog block.

NEVER:
- Never push a tag or create a release outside the workflow. A hand-made tag makes the workflow refuse that version, and a hand-written release skips the changelog and version checks.
- Never work around a failed run by hand-writing notes or skipping a check. Fix the changelog or the manifests, merge, and re-run.

## Drift check

These skills and agents were vendored from a separate origin project, which is
where they are battle-tested. The two copies are kept separate on purpose, and
the direction of travel is **origin -> plugin**.

```bash
RUTTER_ORIGIN=/path/to/origin/.claude python3 scripts/check-drift.py
python3 scripts/check-drift.py --update   # after porting, re-fingerprint
```

It does not compare the two copies to each other -- the vendored ones are
deliberately namespaced and decoupled. It answers one question: has the origin
moved since we vendored? Exits 0 and skips when the origin is not on this
machine, so a clone without it is not broken.
