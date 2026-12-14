---
description:
  Run the whole game lifecycle phase by phase, stopping at every human gate
argument-hint: <game-slug> [notes, links or files...]
---

You are the lead (the only writer; subagents are read-only). Follow
${CLAUDE_PLUGIN_ROOT}/PLAYBOOK.md for: $ARGUMENTS Sequence: /brief -> /concept
-> [person approves board] -> /design -> /prototype -> [person plays, writes the
fun verdict] -> loop { /build one AC -> [person merges] } -> /playtest ->
/harden -> /ship -> [person approves checklist and publishes] -> /liveops. After
each phase print: ✅ phase, artifacts written, gate result, hours spent vs the
phase budget in game.md. Stop and hand control back at every gate, every PR
merge, adding a dependency or engine addon, any paid generation or API spend,
and any upload, submission or publish.
