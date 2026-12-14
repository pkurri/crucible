---
name: headless-playtest
description:
  Make the game playable by a bot without a window - seeded runs, scripted or
  greedy policies, per-run JSON logs, soft-lock and crash detection - for web,
  Godot, Unity and Unreal. Used by /prototype, /build and /playtest.
---

# Headless playtest

A bot cannot tell you a game is fun. It tells you a run can finish, how long it
takes, where it gets stuck, and whether yesterday's change broke it. That is
what the gates need from it.

## The harness

1. **Seeds.** A committed list, for example `playtest/seeds.txt`. New seeds are
   added; old seeds are never removed (a fixed bug keeps its seed).
2. **Policy.** Start with random inputs, then a scripted or greedy policy that
   tries to win. Name the policy in every log. A bot that cannot lose proves
   nothing; check it fails on a deliberately broken build.
3. **Step.** Drive the fixed timestep directly, faster than real time. Never
   sleep on the wall clock.
4. **Stop.** End a run on win, loss, crash, or a step limit. Hitting the step
   limit with no progress is a soft-lock, reported as a failure.
5. **Log.** One JSON per batch in `playtest/runs/<timestamp>.json`:

```json
{
  "build": "<commit>",
  "policy": "greedy-v1",
  "runs": [
    {
      "seed": 7,
      "result": "win|loss|crash|softlock",
      "steps": 4210,
      "seconds_sim": 70.2,
      "metrics": {"deliveries": 3}
    }
  ]
}
```

## Per engine

- **Web:** expose `window.__game` with `reset(seed)`, `step(input)` and
  `state()`, or run the simulation module directly in Node without rendering.
  Use Playwright only for UI flow checks.
- **Godot 4:** a test scene that loads the level, runs the bot, writes JSON and
  calls `get_tree().quit(code)`. Run with
  `godot --headless --path . res://tests/bot_run.tscn`. Confirm the exact flags
  against the installed Godot version's `--help`.
- **Unity:** an Edit Mode or Play Mode test in the Unity Test Framework run in
  batch mode, or the bridge's test runner tool (`run_tests` in MCP for Unity,
  `tests-run` in Unity-MCP).
- **Unreal 5:** automation tests run from the command line, or the Unreal MCP
  toolsets. The `unreal-game-builder` skill has the commands; confirm them for
  the installed engine version.

## Proof of a change

A gameplay change is proven when: unit tests pass, the full seed suite runs,
completion rate and median time stay inside the plan.md thresholds, and no new
crash or soft-lock appears. Paste the summary line, not the whole log.
