---
description:
  Run the bot playtest suite, ingest human session notes, and write
  playtest/results.json against every fun and acceptance criterion
argument-hint: [game-path]
---

Load `playtest-evidence` and follow it for: $ARGUMENTS Send session notes and
run logs to the `playtest-analyst` subagent; you write results.json from its
report. Finish with the build gate output.
