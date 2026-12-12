---
name: meridian
description: "Plans a body of work into a durable decision map — a plans/ file by default, or a configured issue tracker — and a route of tracer-bullet tickets. Use whenever the user wants to plan something out — a feature or bug that needs scoping before code, an idea too vague to act on, a wish to brainstorm directions, or a feeling of being stuck in obvious ideas — even if they don't ask for a formal plan. Also use to chart a new map or, once its frontier is empty, to write its spec and route. Trigger phrases — plan this out, help planning, let's brainstorm, scope this, break this down, turn this idea into a plan, roadmap this, chart the route, to spec, to tickets. Don't use for working or implementing a ticket on an existing map (transit) or sailing a whole map to done (convoy), naming or wording brainstorms, personal or event logistics, tasks the user mainly wants done now, a quick sketch of a small in-session change, auditing existing code (crucible), interrogating shipped work (socratic), or reviewing how the session was conducted (retrospective)."
---

# Meridian

The plan is the meridian — the fixed line the whole body of work steers by. Take bearings → diverge if fogbound → chart the frontier → chart the route. Tickets between those two are worked elsewhere, never here. **The rule: one ticket goes to transit, a whole map goes to convoy.** transit makes one crossing per run and stops; convoy sails the whole route under one orchestrator, unattended. The map lives where the team already works, and it outlives every session. Order of operations: resolve the workspace, resume if a map exists, then Phase 1.

## The workspace

Before any write, settle where the map lives. The default is a file in the repo; a tracker is used only when one is configured or named — never adopted on a repo signal alone.

1. **Persisted choice** — a `## Planning` section in `CONTEXT.md`, else in `AGENTS.md`. If present, use it silently; no confirm.
2. **The user names one** in the request — `github-issues`, `jira`, or `local-markdown`. It overrides rung 1 for this map; persist it only if the user asks.
3. **Otherwise `local-markdown`** — `plans/<slug>.md`. No confirm: a file in the working tree is not a shared system. If the repo shows tracker signals (`.github/ISSUE_TEMPLATE/`, open issues on the remote, Jira keys in commits), say so in one line and offer the tracker as an alternative; the default stays the file.

A tracker named on rung 2 ends in a **confirm** before the first write, phrased as a judgment question. On confirm, ask once: "Record this in CONTEXT.md (or AGENTS.md) so future sessions skip this step?" Write the section only on yes; if neither file exists, offer to create `AGENTS.md`. Offer the same once for a local-markdown map that outlives one session. The persisted line carries what the tracker doc needs:

```markdown
## Planning

Tracker: github-issues · Map query: label meridian:map
```

For Jira, also record the project key, the map and ticket issue types, and the blocking link-type name.

As soon as the rung resolves — before any confirm, since reads such as the map query need none — **MANDATORY READ** `references/trackers/<tracker>.md`. Every map operation — create map, create ticket, wire blocking, claim, frontier query, resolve and close, graduate fog — is done the way that doc says, never improvised. If the doc is missing, fall back to `local-markdown.md`; if that is missing too, use `assets/PLAN.template.md` and tell the user the tracker reference was unavailable.

## The map

One map per effort. By default it is `plans/<slug>.md` from `assets/PLAN.template.md`, tickets as rows in its Frontier table; on a tracker it is a single map item labelled `meridian:map` with tickets as child items. Escalate to `plans/<slug>/` only when Bearings demand multiple documents (spec, PRD) — the map stays the index.

**Seven sections, always all,** in `assets/PLAN.template.md` order — Destination, Bearings, Decision log, Frontier, Fog, Ruled out, Route; the template says what each holds. On a tracker the Frontier section stays empty and is found by query.

**The map is an index, not a store.** A decision lives in exactly one place — its ticket — and the map gists it and links. Refer to tickets by name, never bare number; a wall of `#42 #43` is illegible.

**Tickets.** Each frontier decision is its own ticket, sized to one session, body headed `## Question`, carrying exactly one type label and — for tasks and route items — one mode label declared at creation.

**MANDATORY READ** [`${CLAUDE_PLUGIN_ROOT}/references/vocabulary.md`](${CLAUDE_PLUGIN_ROOT}/references/vocabulary.md) before creating the first ticket. It is the single definition of every `meridian:` and `mode:` label, shared with transit and convoy, and it carries the HITL/AFK rule and the experiment-versus-task tiebreaker. Never restate it here and never infer a label's meaning from its name — a vocabulary that lives in two places drifts.

**Internal choices.** A choice whose answer changes neither what gets built nor what a user sees — an internal structure, a helper's shape, a name only the code carries — is not a ticket. The session decides it and writes one Decision log line, Via I: the choice, the reason, and the condition that would make it wrong. The route gate (Phase 4) lists every Via I line, and the user may reopen any as a judgment ticket.

**Blocking** uses the tracker's native dependency relation so the frontier is visible in its own UI; a **claim** is an assignee, set before any work. The **frontier** is the open, unblocked, unclaimed tickets.

## Sessions

Meridian runs two session kinds; the third belongs to transit or convoy.

- **Chart** — Phases 1–3: bearings, divergence if fogbound, breadth-first frontier, tickets created and wired, researchers fired. Resolves nothing but research and internal choices.
- **Route** — Phase 4: frontier empty; the route gate, spec if demanded, seams, tracer-bullet slices, route tickets, first move.
- **Work** — not meridian's. One ticket → **transit**: claim it, resolve it by label, ripple, release. The whole route → **convoy**: waves of agents under one orchestrator that owns every gate and commit — on a `github-issues` map only; on any other workspace convoy stops, and transit works the route one item per run. Never done here, by either name.

**Resume first.** Before creating a map, look for one — the tracker doc's map query *and* glob `plans/*.md`; a map found only in `plans/` on a tracker workspace is stale — ask whether to migrate or ignore it. If found, load the map body only (not every ticket), run the map check below and report what it prints, restate Destination and the current frontier in two lines, and pick the session kind from its state: open undeferred tickets → hand to transit, or to convoy if the user wants them all worked without stopping; only deferred tickets (or none) and no Route → route session; Route present → hand to transit for one item, convoy for the whole route; the user brings new scope to a live map → run Phase 3 rounds on that branch only, create and wire its tickets, stop. Several plausible matches → list them and ask; never guess. A changed Destination marks the map superseded and starts a successor linking back.

**The map check.** `node "${CLAUDE_PLUGIN_ROOT}/skills/meridian/scripts/validate-map.mjs" map <file>` checks a map body's shape — the seven sections in order, the Decision log and Frontier tables unbroken by a blank line, each Decision log row's number and Via — and `… item <file>` checks a route item body. `-` in place of the file reads stdin, so a tracker body pipes in. Its last line is the verdict: `OK` or `OK — <n> warnings` (exit 0), or `REJECTED — <n> errors…` after at least one `ERROR` line (exit 1). Read that line, not the exit code. No verdict line, exit 2, or no `node` on this machine → say the check did not run and compare by eye against `assets/PLAN.template.md` and `references/route.md`; an unrun check is never reported as clean.

## Phase 1 — Take bearings

Name what the user brought — idea, feature, bug, an itch to brainstorm — and state a candidate Destination in one sentence they would sign. Pitch it one level above the task as phrased: ask what should happen once this is done, and write that outcome as the Destination (a bug → this class of crash never recurs, not this crash fixed). The tell for more altitude is work that will be discussed in recurring meetings or reviews: the Destination is what those meetings exist to produce. Creative work keeps the altitude the user set. Then diagnose:

- Destination statable and confirmed → create the map, fill Destination and Bearings, go to Phase 3.
- Destination vague, directions missing or all obvious, or the user signals stuckness → fill Bearings with what is known, go to Phase 2.
- The user rejects the candidate without naming what's wrong → the rejection is fog; go to Phase 2.

Ask at most two orienting questions here; deeper questions belong on the frontier where they are tracked. Appetite is a Bearings entry — ask for it, never assume it.

**No fog, no map.** Before creating the map for a signed Destination, sketch the Phase 3 sweep: if nothing in it outlives this session, say so and ask how the user wants to proceed instead of charting a map for one sitting's work.

Completion criterion: the workspace is resolved (confirmed where the ladder requires it), and the map exists with Bearings filled and either a signed Destination or a named fog symptom.

## Phase 2 — Diverge (only when fogbound)

MANDATORY READ [`references/divergence.md`](references/divergence.md) before running any move. Do NOT load it when Phase 1 routed straight to Phase 3.

If the reference is missing or unreadable, do not improvise moves: write the fog symptom into the map, tell the user the reference was unavailable, and end the session.

Match the symptom to one move — one move per pass, never two. Run its full loop including the kill rule and record everything on the map: survivors as candidate directions, dead ideas in Ruled out with kill reasons. Present survivors and let the user pick — divergence never converges on their behalf. A second pass with a different move is allowed if the user asks or nothing survived. A barren or unfinished pass ends the session with the fog symptom written into the map; the next chart session resumes from it.

Completion criterion: the user has picked a direction, the Destination is written from it, and Ruled out is non-empty or the barren pass is recorded.

## Phase 3 — Chart the frontier (chart session)

Sweep the whole body of work breadth-first — scope, users, data, interfaces, sequencing, risks, quality bar — as a **design tree**, every decision branching into the ones that hang off it. Put the sweep to the user in **rounds**:

- Before the first round, restate the Destination as verbs — what it must get whom to do, in what time — and name the fields whose practitioners do that work; each field is a sweep lens, and one is an adversary (what a short seller or a forensic accountant would check). Take each field's methods, tools, and raw material, never its voice: a lens that only changes vocabulary is role-play and finds nothing.
- A round is the tree's current frontier — every candidate decision whose prerequisites are settled. Number each, give its type, and where you have one, a recommended answer with its main weakness and, for each rival, the condition under which it would be the right call and why that condition does not hold now. A candidate that depends on another still open this round belongs to a later round.
- A candidate that only a migration on live data, a public contract change, or a rewrite could undo is **one-way** — say so on its ticket and its Decision log line. Before a round that holds one-way candidates, spawn one `rutter:refuter` over all their recommendations — each a claim, with the Destination and the Decision-log lines it rests on. Each question then shows the strongest objection that survived; a REJECTED recommendation is rewritten before it is asked.
- Facts are yours to find — the `rutter:scout` agent for where something is, a researcher for what is true — for anything in the filesystem, tools, or docs; never ask the user for a fact you could look up. Only the questions downstream of a running researcher wait.
- The user confirms, merges, kills, or answers each candidate. A killed candidate → Ruled out with its reason. An **answered** candidate is not ticketed — it goes straight to the Decision log, Via J. What cannot yet be framed as a question → Fog, with what would clarify it; the test is whether the question can be *stated* precisely now, not answered. Do not pre-slice fog into tickets.
- Sharpen terms as they surface (see Rules).

Rounds end when the tree has no unvisited branch. Then create tickets, and wire blocking in a **second pass** — items need ids before they can reference each other. Claim every research ticket that blocks an open ticket or feeds a route item and fire a researcher on each now — a `general-purpose` subagent, `model: sonnet`, briefed per `${CLAUDE_PLUGIN_ROOT}/skills/transit/references/dispatch.md` § meridian:scout, never the `rutter:scout` agent, which returns locations only. A research ticket that does neither is wired to what it informs or closed not planned before anything is spent on it. Researchers run in parallel and report back as text. Record each finding per the tracker doc's *Resolve and close*; findings follow that same section (every claim cited and confidence-flagged). A finding's cited paths are kept with it, each with the short commit it was read at (`path:line @<sha>`) — Phase 4 draws Known locations from them, and a later session diffs them to see which premises moved. A finding that implies a decision becomes a new judgment ticket, never a decision. Then stop: charting resolves nothing else.

Completion criterion: every candidate the rounds surfaced is a ticket, a log line, a Ruled out line, or a Fog line; blocking is wired; researchers are fired; nothing else is resolved.

## Phase 4 — Chart the route (route session)

Precondition: no open, undeferred tickets. MANDATORY READ [`references/route.md`](references/route.md) for the spec shape, seam rules, slicing rules, route item body, and the Known-locations check.

**The route gate.** Before anything is sliced, restate the Destination and the decisions that closed in a few lines, list every Via I line with one-way ones first, then put it to the user:

```text
Frontier empty — <n> decisions logged (<n> internal, listed above), <n> ruled out.
Accept charts the route; revise reopens the rounds or turns an internal choice into a judgment ticket.
(a)ccept / (r)evise
```

`(a)` goes on to the route. `(r)` asks what is wrong: a reopened internal choice or a new question becomes a ticket, created and wired, and the route waits until the frontier is empty again. Silence is not an accept.

Then, per the reference and in this order: spec (only when Bearings demanded one or the Route exceeds a handful of items) → seams confirmed with the user → tracer-bullet slices → quiz → Known locations filled from the map's findings and checked by one `rutter:verifier` spawn, briefed one claim per line in its input format, `<id> path:line — <text> @<sha>`, per the reference's § Checking Known locations (CORRECTED fixes an entry, REJECTED drops it) → on a tracker, every item body piped through the map check's `item -` (`REJECTED` blocks publishing that item; no verdict line or no `node` means the check did not run — say so); on local-markdown each Route line carries the template's fields instead → publish as `meridian:slice` items, each with `mode:agent` or `mode:human`. An item no decision demanded is scope creep — flag or cut it. An item whose file set no finding covers is published with `None established.` — locating it is transit's or convoy's work, never a reason to hold the route.

Name the **first move** — the smallest route item that unblocks the most — mark the map route-ready, and stop. Implementation belongs to transit (one item) or convoy (the whole map); say which fits and hand it over.

Completion criterion: every log entry is reflected in a route item or explicitly needs no work; the route gate was accepted; seams are confirmed; every item has acceptance criteria, a mode label, and wired blockers; every item carries Known locations — cited entries or `None established.`; the first move is named; nothing has been implemented.

## Rules

- Ruled out stays on the chart — every killed path keeps its name and kill reason; visible dead ends are what make the surviving plan credible.
- A barren move says so — "this produced nothing" is a valid result. A session where every technique works was faked.
- Every recommendation names its main weakness; one without is advertising.
- A finished map with an empty Ruled out and no weighed alternatives in the log is flagged as untested — nothing was weighed, so nothing was chosen.
- Research answers cite their evidence; an uncited claim is speculation and is marked as such.
- Terms are sharpened as they land: a term that conflicts with `CONTEXT.md`'s glossary is called out and settled; a fuzzy or overloaded one gets a canonical name; a resolved term is written to `CONTEXT.md` immediately, glossary only, never implementation detail.
- A quality bar is a specific hard number — 200 ms, zero crashes — written as reachable; "as fast as practical" cannot fail, so nothing was decided. Ask for the number the user would call unreasonable and treat it as solvable until a run shows otherwise.
- Offer an ADR only when the decision is hard to reverse, surprising without context, and a real trade-off — all three.
- **Read-only agents are checked, not trusted.** `git status --porcelain -uall` immediately before every `rutter:scout`, `rutter:refuter`, or `rutter:verifier` spawn, and again the moment it returns, before its output is used; agents launched in one message share the before snapshot. A changed path this session did not write means an agent wrote: discard that launch's output, name the path to the user, spawn again.

## NEVER

- **NEVER write to a tracker before the workspace is confirmed**
  **Instead:** Walk the ladder; confirm a named tracker; default to the plans/ file; persist only when the user says yes.
  **Why:** A tracker is shared. An unasked-for map item with five new labels is noise the whole team sees and someone has to clean up.

- **NEVER resolve a non-research ticket in a chart or route session**
  **Instead:** Create it, wire it, fire researchers on research; hand the rest to transit, or to convoy if the user wants the map worked end to end.
  **Why:** With the whole frontier in view, the pull to finish it turns charting into a monologue that decides on the user's behalf — one ticket per run is what keeps each answer honest.

- **NEVER invent timelines or effort estimates**
  **Instead:** Record appetite in Bearings; give the Route order and acceptance criteria only.
  **Why:** A confident "~4.5 weeks" nobody asked for anchors every later scoping conversation to a number with no evidence.

- **NEVER ask a subagent to write the map**
  **Instead:** Scouts return text; the orchestrator writes every artifact.
  **Why:** The map is the only state that survives the session; an agent writing it directly leaves the orchestrator unable to reconcile what the map claims with what was decided.

- **NEVER write a path into a route item's Known locations that no finding produced**
  **Instead:** Cite the scout ticket, prototype, or read that established it; write `None established.` when nothing was.
  **Why:** A guessed path reads on the item exactly like an evidenced one, and a builder briefed to trust it edits the wrong file with confidence.

- **NEVER start implementing route items on your own initiative**
  **Instead:** Name the first move and stop; transit or convoy implements, and only from a ticket labelled for it.
  **Why:** Planning and doing in one sitting bends the route toward whatever is easiest to execute right now.
