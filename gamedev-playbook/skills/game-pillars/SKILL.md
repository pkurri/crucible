---
name: game-pillars
description:
  From the approved concept, write PILLARS.md (pillars, core loop, measurable
  fun criteria, acceptance criteria, out of scope, non-negotiables),
  playtest/plan.md that says how every fun criterion is measured, and
  budgets.json. Used by /design.
---

# Pillars, fun criteria and budgets

## PILLARS.md

Copy `${CLAUDE_PLUGIN_ROOT}/templates/PILLARS.md`.

- **Pillars (P-n):** three at most. Each must be usable to reject a feature.
  "Fun combat" rejects nothing; "every hit moves the enemy" rejects floaty
  combat.
- **Core loop:** verb, feedback, reward, reason to repeat.
- **Fun criteria (F-n):** observable, with a number, naming the pillar. Mark
  each `must` or `should`. Prefer behaviour over opinion: "starts a second run
  unprompted" over "says it was fun". Write at least one bot-measurable and one
  human-measured criterion.
- **Acceptance criteria (AC-n):** what the shipped slice does. One vertical
  slice per AC. Each needs a test that can fail.
- **Non-negotiables:** rating, monetisation rules (no loot box or real-money
  mechanic without the person's sign-off), accessibility floor, save integrity,
  asset provenance.

## playtest/plan.md

Copy the template. Every F-n id must appear with its kind (bot or human),
measure, threshold and number of runs or players. The design gate fails on any
missing id. Thresholds are set now, before results exist, and changing one later
is flagged by the build verifier.

## budgets.json

Copy the template and set numbers for the platform:

| Platform             | Typical starting budgets                                 |
| -------------------- | -------------------------------------------------------- |
| Web portal / itch.io | interactive in 3 s, initial download small, 60 fps       |
| Mobile store         | cold start under 5 s, steady 60 fps or 30 fps by design  |
| Mini game (Douyin)   | small first package, strict memory; verify current limit |
| PC / Steam           | 60 fps on the stated minimum spec, no hitch over 100 ms  |

These are starting points, not platform rules. Confirm store limits against the
store's current documentation and record the URL in design.md.

`direction` is `min` for things that must stay above the limit (fps) and `max`
for things that must stay below (load time, size, memory).
