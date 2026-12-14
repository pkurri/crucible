---
description:
  From an approved concept board, write PILLARS.md, design.md, playtest/plan.md
  and budgets.json, and choose the engine and agent tooling
argument-hint: [game-path]
---

Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/gate.mjs" concept GAME_PATH` first. If
it exits non-zero, print its reasons and stop. Then load `game-pillars` and
`engine-and-tooling` and follow them for: $ARGUMENTS Finish by running the
design gate and printing its literal output.
