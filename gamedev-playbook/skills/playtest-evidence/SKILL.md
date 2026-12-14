---
name: playtest-evidence
description:
  Collect bot and human playtest evidence against every fun and acceptance
  criterion and write playtest/results.json, which the build gate reads. Covers
  running human sessions without leading the player. Used by /playtest.
---

# Playtest evidence

## Bot criteria

Run the full seed suite on the build being judged. Record the commit.

## Human sessions

The person runs them; the agent prepares and analyses.

- Players who did not build it and have not seen it. Friends who know the
  builder count less; say so in the notes.
- Do not explain the game. Watch first. Ask after: "What were you trying to do
  there?", "What would you do next?". Never "Was it fun?".
- Write raw notes in `playtest/sessions/<date>-<player>.md`: what they did,
  where they stopped, what they said, word for word.
- Behaviour beats opinion: started another run, quit at the same spot, asked to
  keep playing.

## Analysis

Send `playtest/runs/` and `playtest/sessions/` to the `playtest-analyst`
subagent. Write `playtest/results.json` from its report (shape in
`${CLAUDE_PLUGIN_ROOT}/templates/results.json`). For each criterion: `measured`,
`pass`, `evidence` (a path) and `must`. An `insufficient` criterion is
`pass: false` until more runs or players exist.

## When a must criterion fails

Do not change the threshold. Choose: fix the game (new slice), run more sessions
if the result was insufficient, or take it to the person as a design decision
recorded in design.md Decisions. Then re-run the build gate.
