---
description:
  Build the throwaway greybox that answers the chosen concept's one question,
  run the bot playtest, and stop for a person's fun verdict
argument-hint: [game-path]
---

Run the design gate
(`node "${CLAUDE_PLUGIN_ROOT}/scripts/gate.mjs" design GAME_PATH`). If it is
closed, print the reasons and stop. Load `greybox-prototype` and
`headless-playtest` and follow them for: $ARGUMENTS Write prototype/verdict.md
from the template with `fun: undecided`. Never write the verdict, the "What I
saw" section or approval yourself. Stop and ask the person to play the build.
