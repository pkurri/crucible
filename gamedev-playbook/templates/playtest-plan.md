# Playtest plan

Every fun criterion in PILLARS.md appears here with how it is measured. The
design gate checks that none is missing.

| Id  | Kind  | Measure                         | Threshold | Runs or players |
| --- | ----- | ------------------------------- | --------- | --------------- |
| F-1 | bot   | time to first completed run (s) | <= 90     | 20 seeded runs  |
| F-2 | human | starts a second run unprompted  | >= 4 of 6 | 6 new players   |

## Bot playtest

- Command: TODO
- Seeds: TODO (fixed list, committed)
- Policy: TODO (random, scripted, or greedy; say which, a bot that cannot lose
  proves nothing)
- Output: `playtest/runs/[timestamp].json`

## Human sessions

- Who: TODO (new to the game; not the builder)
- Protocol: silent observation first, questions after. Do not explain the game.
- Notes go in `playtest/sessions/[date]-[player].md`, raw.

## What a bot cannot tell you

Whether it is fun. Bot results gate completability, pacing and regressions.
Human sessions gate fun.
