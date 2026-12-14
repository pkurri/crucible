---
name: engine-and-tooling
description:
  Choose the engine, addons and the agent's tooling (editor MCP bridge, CLI,
  headless runner) for the approved concept, and write design.md sections Engine
  and stack, Systems, Content plan, Agent tooling and Decisions with sources.
  Used by /design.
---

# Engine and agent tooling

## Engine

Use the `game-engine-helper` skill matrix as a start, then decide on three
facts: the platform in game.md, what the team already knows, and whether a
headless runner exists so a bot can play. Record rejected options in Decisions
with the reason and what would reverse it.

Addons: record name, version and licence for each. GPL code linked into the game
is a decision for the person, not a default.

For Godot 3D (physics, terrain, effects, voxels, navigation) see the
`godot-3d-stack` skill. For Unreal 5 see `unreal-game-builder`.

## Agent tooling

The agent needs one way to change the game and one way to prove the change
without a person watching. Pick per engine (details and install commands in the
`game-editor-mcp-bridges` skill):

| Engine                 | Change                      | Prove headless                          |
| ---------------------- | --------------------------- | --------------------------------------- |
| Web (Phaser, Three.js) | files + dev server          | Playwright or the game's own bot loop   |
| Godot 4                | files (.gd, .tscn are text) | `godot --headless` running a test scene |
| Unity                  | Unity MCP bridge or files   | Unity Test Framework in batch mode      |
| Unreal 5               | built-in Unreal MCP server  | automation tests from the command line  |

Bridges that run arbitrary code in the editor (`execute_code`,
`execute_blender_code`, `execute_tool_script`, `csharp-exec`) are powerful and
unreviewed. In Agent tooling, write what the agent may call without asking.

Agent studio templates (Claude-Code-Game-Studios, OpenGame, Game-Anything) can
be used inside a phase, but this playbook's gates still apply. Do not install
one into the game repo without the person's approval; they bring their own hooks
and rules.

## Systems

Name the deterministic seams before writing gameplay: seeded RNG passed in, a
fixed simulation timestep, a clock the test controls, game state that
serialises. Without them the headless playtest is flaky and the build gate is
noise.

## Done when

design.md has every section, no TODO, and `game.md` Verify commands lists real
test, headless playtest and build commands.
