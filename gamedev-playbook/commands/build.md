---
description: Build the game one acceptance criterion at a time - failing test first, then the slice, headless playtest, simplify, verify, PR
argument-hint: [game-path] [AC-id]
---

Run the prototype gate. If it is closed, print the reasons and stop. Load
`vertical-slice` and follow it for: $ARGUMENTS. Without an AC id, take the first
acceptance criterion in PILLARS.md that has no merged slice. One slice per run.
Stop after the PR is open; a person merges.
