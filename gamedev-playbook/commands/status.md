---
description:
  Show where the game is - phase, every gate's status, artifacts present, open
  questions and the one next command
argument-hint: [game-path]
---

Game folder: the path in
$ARGUMENTS if given, otherwise the only folder under `./games/`.
Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/gate.mjs"
PHASE GAME_PATH` for concept, design, prototype, build and ship, in order, and
stop at the first closed gate. List which artifacts exist (game.md,
concept/{evidence.jsonl,concepts.json,board.md}, PILLARS.md, design.md,
budgets.json, playtest/{plan.md,results.json,runs/,sessions/},
prototype/verdict.md, assets/ledger.csv, release/checklist.md). Recommend
exactly one next command. Read only; change nothing.
