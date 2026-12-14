---
name: mcp-unity
description: >
  Unity Editor automation and integration via Model Context Protocol (MCP).
  Enables AI assistants to manage assets, control scenes, edit scripts, and
  automate Unity Editor tasks directly.
triggers:
  - 'Unity Editor'
  - 'Unity MCP'
  - 'Unity automation'
  - 'control Unity'
  - 'Unity scene'
  - 'Unity assets'
---

# Skill: MCP Unity

Bridge the gap between your AI assistant and the Unity Editor. This skill
integrates the **Unity MCP** server to allow direct manipulation of Unity
projects from the chat.

## 🚀 Capabilities

- **Scene Management**: Find, create, and manage GameObjects, components, and
  scene hierarchy.
- **Asset Control**: Manage textures, materials, prefabs, and project assets.
- **Scripting**: Create, edit, and validate C# scripts with live compilation
  checks.
- **Editor Automation**: Execute menu items, manage build settings, and control
  the Unity Profiler.
- **Physics & Graphics**: Configure physics settings, layer matrices, volumes,
  and rendering stats.

## 🛠️ MCP Tools

Tool names as listed in the MCP for Unity docs (December 2026):

- `manage_scene`, `manage_gameobject`, `manage_components`, `manage_prefabs`:
  scene hierarchy and objects.
- `manage_asset`, `manage_material`, `manage_shader`, `manage_texture`,
  `manage_sprite`: assets.
- `create_script`, `apply_text_edits`, `script_apply_edits`, `validate_script`,
  `unity_reflect`: C# scripts with API checks.
- `manage_build`, `manage_profiler`, `manage_physics`, `manage_ui`,
  `manage_vfx`: build settings, profiling and subsystems.
- `run_tests`, `get_test_job`, `read_console`: prove changes.
- `unity_docs`: official Unity documentation into context.
- `execute_code`, `execute_menu_item`, `batch_execute`: run arbitrary code or
  menu items. Agree with the project owner which of these the agent may call
  without asking.

## 📋 Setup Instructions

Requires Unity 2021.3 LTS to 6.x and Python 3.10+ with uv.

1. **Unity Side**: Package Manager > Add package from git URL:
   `https://github.com/CoplayDev/unity-mcp.git?path=/MCPForUnity#main`. For
   production, pin a release tag instead of `#main`. Alternative:
   `openupm add com.coplaydev.unity-mcp`.
2. **Client**: `Window > MCP for Unity > Configure All Detected Clients`.
3. **Transport**: HTTP by default at `http://localhost:8080/mcp`.

Alternative bridge: IvanMurzak's Unity-MCP (Unity 2022.3+, reaches compiled
games, custom C# tools). Compare both in `game-editor-mcp-bridges`.

## ⚙️ Recommended Skill Chain

- `gaming-studio` for high-level project orchestration.
- `game-engine-helper` for initial architecture and engine decisions.
- `agency--game-development--unity--unity-architect` for hands-on
  implementation.
- `workflow-gamedev-playbook` for gates: headless tests via `run_tests` feed the
  playtest evidence.
