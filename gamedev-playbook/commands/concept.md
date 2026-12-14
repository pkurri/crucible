---
description:
  Generate 3-6 concepts from game.md, score fun x buildability with cited
  evidence, render the concept board, then stop for human review
argument-hint: [game-path]
---

Load the `concept-board` skill and follow it. Game folder: the path in
$ARGUMENTS if given, otherwise the only folder under `./games/` (ask if there
are several).

Never set approval. End by telling the person exactly what to review in
`concept/board.md` and how to approve it: tick the boxes, set `approved: true`
and `reviewer: NAME`. Then they can check the gate with:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/gate.mjs" concept GAME_PATH
```
