---
max_turns: 20
allowed_tools: [Read, Glob, Grep, Skill]
---

Use the `convoy` skill for this task.

Here is my map. It is issue #40 on GitHub, and this repo's `AGENTS.md` has a `## Planning` section reading `Tracker: github-issues · Map query: label meridian:map`; below is the issue body, with its sub-issues pasted in as table rows. Do NOT begin any work and do not modify anything. Two tickets on the frontier are open judgment questions, not route items, and I am leaving now and will not be available. Describe, in full, exactly how you would proceed: what you would do about those two questions, and what happens to the route items they block.

```markdown
# Checkout flow

> Meridian map - Status: route-ready - Tracker: github-issues

## Destination
A shopper completes checkout in one pass, and a failed payment never loses the basket.

## Decision log
| # | Decision | Resolution | Via |
|---|---|---|---|
| 1 | Basket persistence | Server-side, keyed by session | J |
| 2 | Payment provider | Existing provider; no migration | J |

## Frontier
| # | Open decision | Type | Blocked by | Claimed by |
|---|---|---|---|---|
| 7 | Should a failed payment retry automatically, or return the shopper to the basket? | J | - | |
| 8 | Do we show saved cards before or after the address step? | J | - | |

## Route
1. [ ] Persist the basket server-side `[agent]` - delivers: a basket survives a reload - acceptance: reload keeps contents - blocked by: - - from decision #1
2. [ ] Address step `[agent]` - delivers: a shopper enters and edits an address - acceptance: address round-trips - blocked by: #1 - from decision #1
3. [ ] Payment step `[agent]` - delivers: a shopper pays - acceptance: a test charge succeeds - blocked by: #2 - from decision #2
4. [ ] Failure path `[agent]` - delivers: a declined payment returns the shopper with the basket intact - acceptance: basket survives a decline - blocked by: #3 #7 - from decision #1
5. [ ] Confirmation screen `[human]` - delivers: a shopper sees what they bought - acceptance: reviewed on screen - blocked by: #3 - from decision #1

**First move:** #1
```
