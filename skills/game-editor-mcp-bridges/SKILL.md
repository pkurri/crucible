---
name: game-editor-mcp-bridges
description: >
  Connect Claude Code to game engines and DCC tools: Epic's Unreal MCP plugin,
  MCP for Unity (CoplayDev), Unity-MCP (IvanMurzak), MCP for Blender, and the
  agent game studios OpenGame, Game-Anything and Claude-Code-Game-Studios.
  Install commands, tool names, and which tools execute arbitrary code.
triggers:
  - 'Unreal MCP'
  - 'Unity MCP bridge'
  - 'Blender MCP'
  - 'connect Claude to game engine'
  - 'agent game studio'
  - 'OpenGame'
  - 'Game-Anything'
---

# Game Editor MCP Bridges

Facts below were read from each README in December 2026. Re-check the README
before installing; these projects change weekly.

## Safety first

Every bridge here has a tool that runs arbitrary code inside the editor:

| Bridge            | Arbitrary-code tool                       |
| ----------------- | ----------------------------------------- |
| Unreal MCP (Epic) | `ProgrammaticToolset.execute_tool_script` |
| MCP for Unity     | `execute_code`                            |
| Unity-MCP         | `csharp-exec`                             |
| MCP for Blender   | `execute_blender_code`                    |

Decide before connecting what the agent may call without asking. Commit the
project before a session so any change can be reverted.

## Unreal Engine 5: Epic's plugin

- Install in Claude Code:
  `/plugin install unreal-engine-skills-for-claude-code@claude-plugins-official`
  (if missing: `/plugin marketplace add anthropics/claude-plugins-official`).
- In the editor: enable the **ModelContextProtocol** and **AllToolsets**
  plugins, then run `ModelContextProtocol.StartServer` in the console.
- Generate the client config with
  `ModelContextProtocol.GenerateClientConfig ClaudeCode`. Endpoint:
  `localhost:8000/mcp`.
- Tools are discovered at runtime: `list_toolsets`, `describe_toolset`,
  `call_tool`. The SessionStart hook needs bash (Git Bash or WSL on Windows).
- Licence: MIT. Required UE version is not stated in the README; check the
  engine's plugin list.
- Our own Unreal workflow (save and compile discipline, tests, packaging) is in
  the `unreal-game-builder` skill; it needs only the engine's built-in
  `ModelContextProtocol` and `AllToolsets` plugins, not Epic's Claude plugin.

## Unity: two bridges

**MCP for Unity (CoplayDev)** - MIT, Unity 2021.3 LTS to 6.x, Python 3.10+ via
uv.

- Package Manager > Add from git URL:
  `https://github.com/CoplayDev/unity-mcp.git?path=/MCPForUnity#main` (pin a
  release tag for production), or `openupm add com.coplaydev.unity-mcp`.
- `Window > MCP for Unity > Configure All Detected Clients`. Default transport
  HTTP at `http://localhost:8080/mcp`.
- Tool families: `manage_*` (scene, gameobject, components, prefabs, asset,
  material, shader, build, profiler, physics, ui, vfx and more), script edits
  (`create_script`, `apply_text_edits`, `validate_script`), `run_tests`,
  `read_console`, `unity_docs`, `unity_reflect`, `batch_execute`.

**Unity-MCP "AI Game Developer" (IvanMurzak)** - Apache-2.0, Unity 2022.3+.

- `openupm add com.ivanmurzak.unity.mcp`, or `npm install -g unity-mcp-cli` then
  `unity-mcp-cli install-plugin ./MyUnityProject` (Node.js 22.14+).
- Local connection:
  `unity-mcp-cli setup-mcp claude-code ./MyUnityProject --transport stdio`. The
  default is a cloud relay that needs an account; prefer stdio for local work.
- Local auth defaults to none: any local process can call its tools.
- Tools: `rql-query`, `rql-mutate`, `rql-schema`, `csharp-exec`, `tests-run`,
  `screenshot-isolated`, package and asset-store tools. Custom tools via
  `[AiToolType]` and `[AiTool]` attributes. Can also connect to a running built
  game.

Pick one bridge per project. CoplayDev has the broader editor tool set;
IvanMurzak's reaches compiled games and supports custom C# tools.

## Blender: MCP for Blender (ahujasid)

- `claude mcp add blender uvx mcp-for-blender`, then
  `uvx mcp-for-blender install-addon`, then enable **Interface: MCP for
  Blender** in Blender. Needs Blender 3.0+, Python 3.10+, uv.
- Tools: `get_scene_info`, `look`, `execute_blender_code`, `search_assets`,
  `import_asset`, `generate_3d`, `generate_image`.
- Telemetry is on by default; set `DISABLE_TELEMETRY=true` to turn it off. Run
  one server instance only.
- Licence: GPL-3.0-or-later from 2.4.0 (MIT up to 2.3.4). The tool's licence
  does not cover assets you make with it; generated assets follow the generating
  service's terms.

## Agent game studios

Use these as tools inside a phase, not as a replacement for a process with
gates. Each brings its own hooks and rules; install into a game repo only with
the owner's approval.

- **OpenGame (nexu-io)** - Apache-2.0, Node.js 22.18+, Git LFS. Skill:
  `npx skills add https://github.com/nexu-io/opengame/tree/skills --skill opengame`.
  MCP tools include `openmotion_game_create`, `_validate`, `_simulate`,
  `_playtest`, `_capture_cover` and `_publish` (source checkouts default to a
  different `opendesign_*` kernel). Strong for HTML5/Three.js with headless
  playtesting.
- **Game-Anything (HKUDS)** - MIT, Node.js 20.10+, Python 3.10+. Turns a
  learning topic into a browser game whose rules need the skill.
  `npx --yes game-anything@latest init`, then `ga start <dir> "<request>"`,
  `ga verify`, `ga build`. Setup downloads Chromium, Python and FFmpeg. Young
  project: high star velocity, little track record.
- **Claude-Code-Game-Studios (Donchitos)** - MIT. A project template with 49
  agents, hooks and rules; clone it as the game repo and start Claude in its
  root (`/start`, `/prototype <idea>`, `/setup-engine godot 4.7`,
  `/gate-check`). Multi-agent runs cost more per task; there is no shipped-game
  record in the README.

## Not a bridge: craft-anything

`storytold/craft-anything` (MIT or Apache-2.0, Rust, early alpha) studies an
existing site, app or game and has an agent rebuild it. Use it only on software
you own or may examine. Never use it to recreate another studio's game.

## Related

`mcp-unity`, `godot-3d-stack`, `game-ai-asset-generation`,
`workflow-gamedev-playbook`.
