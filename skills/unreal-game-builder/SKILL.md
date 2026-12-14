---
name: unreal-game-builder
description: >
  Build an Unreal Engine 5 game with Claude Code: project layout, driving a live
  editor through Unreal's built-in Model Context Protocol server (toolset
  discovery, save and compile discipline), C++ and Blueprint conventions,
  automation tests from the command line, and packaging a build with RunUAT
  BuildCookRun. Our own skill, written from Epic's public plugin and docs as
  references.
triggers:
  - 'build an Unreal game'
  - 'Unreal Engine 5 project'
  - 'drive the Unreal editor'
  - 'package Unreal build'
  - 'Unreal automation tests'
  - 'RunUAT BuildCookRun'
---

# Unreal Game Builder

Facts were read from Epic's public plugin
(`EpicGames/unreal-engine-skills-for-claude-code-plugin` v3.1.2) and
dev.epicgames.com in December 2026. The engine source is private, so the minimum
engine version of the MCP server is not stated; check the Plugins window of your
installed engine.

## 1. Project setup

- One `.uproject` at the repo root. Commit `Config/`, `Content/`, `Source/` and
  the `.uproject`; ignore `Binaries/`, `Intermediate/`, `Saved/`,
  `DerivedDataCache/`. Use Git LFS (or Perforce) for `.uasset` and `.umap`.
- Game rules that must be tested go in C++ or plain data (DataTables,
  DataAssets), not only in Blueprint graphs. Blueprints are binary assets: a
  reviewer cannot read the diff.
- Deterministic seams for bots: a seeded random stream passed in, a fixed
  simulation step for tests, state that serialises to a SaveGame.

## 2. Connect the agent to the editor

Unreal ships an MCP server as engine plugins. In the `.uproject` enable both
`ModelContextProtocol` and `AllToolsets`; with only the first, the server starts
with no tools.

| Step          | How                                                                                    |
| ------------- | -------------------------------------------------------------------------------------- |
| Start         | console `ModelContextProtocol.StartServer [port]`; default `http://127.0.0.1:8000/mcp` |
| Auto-start    | launch flags `-ModelContextProtocolStartServer -ModelContextProtocolPort=<port>`       |
| Client config | console `ModelContextProtocol.GenerateClientConfig ClaudeCode` writes `.mcp.json`      |
| Stop, refresh | `ModelContextProtocol.StopServer`, `ModelContextProtocol.RefreshTools`                 |

Several editors open at once: give each workspace its own fixed port. Localhost
is not a trust boundary; any local process can call the server.

## 3. Working in a live editor

The server exposes three discovery tools: `list_toolsets`, `describe_toolset`,
and `call_tool(toolset_name, tool_name, arguments)`. Always discover before
calling; toolset names vary by engine version. Toolsets seen in Epic's material:
`LevelTools`, `AssetTools`, `BlueprintTools`, `MaterialTools`,
`StaticMeshTools`, `NiagaraTools`, `SequencerTools`, `ObjectTools`,
`LiveCodingToolset`, `AutomationTestToolset`, `AgentSkillToolset`.

Rules:

1. **Save before and after** a batch of changes. Commit before a session.
2. **Wait for compilation.** After C++ edits, compile through
   `LiveCodingToolset` and wait for the result before the next call.
3. **One dependent call at a time.** Do not fire a call that needs the result of
   one still running.
4. **Check every result.** Anything that is not an explicit success stops the
   sequence; report it.
5. **Mind Play In Editor.** Do not edit assets while PIE is running.
6. **Project skills first.** If `AgentSkillToolset` lists project skills, read
   them; they override these defaults.
7. **Arbitrary code** (`ProgrammaticToolset.execute_tool_script`, Python) only
   with the owner's agreement for that session.

## 4. Test from the command line

Automation tests are how the agent proves a change without a person watching.
The documented form:

```bash
UnrealEditor-Cmd <Project>.uproject -ExecCmds="Automation RunTest MyGame.Gameplay;Quit" -ReportExportPath="Saved/TestReports"
```

Add `-Unattended -NullRHI` to run without a window (from Epic's plugin; not on
the docs page, so confirm on your version). Group tests by name
(`MyGame.Gameplay`, `MyGame.Bot`) so one command runs a set. A bot playtest is
an automation test that loads the map, drives the pawn with a scripted input
policy for N seeds, and writes JSON (see the `headless-playtest` skill in the
`gamedev-playbook` plugin).

## 5. Package a build

Documented base command (Windows; `RunUAT.sh` on Mac and Linux):

```bash
<EngineRoot>/Engine/Build/BatchFiles/RunUAT.bat BuildCookRun -project=<abs path>/MyGame.uproject -clientconfig=Development
```

A store build also needs a target platform, the Shipping configuration and an
output folder. The common flags are
`-platform=Win64 -clientconfig=Shipping -build -cook -stage -pak -archive -archivedirectory=<dir>`;
these come from community use, not the docs page, so run
`RunUAT BuildCookRun -help` on your engine and record the exact command in
`game.md`.

After packaging:

- Launch the packaged executable once on a clean machine or VM.
- Record the output folder, the executable path relative to it (needed as
  `AppLaunch` when uploading) and the build size.
- Never ship a Development build to a store.

## Related

`unreal-performance-optimization`, `unreal-build-automation`, `eos-integration`,
`workflow-epic-games-store-release`, `game-editor-mcp-bridges`,
`game-engine-helper`, `game-ai-asset-generation` (Audio2Face for UE),
`agency--game-development--unreal-engine--unreal-systems-engineer`,
`workflow-gamedev-playbook`.
