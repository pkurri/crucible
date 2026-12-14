---
name: godot-3d-stack
description: >
  Godot 4 3D production stack for a small team aiming above its budget: Jolt
  physics (built in since 4.4), Terrain3D, godot_voxel, Effekseer particle
  effects, and the built-in Recast-based navigation. Covers install routes,
  editions, licences and the caveats that break exports.
triggers:
  - 'Godot 3D game'
  - 'Godot physics Jolt'
  - 'Godot terrain'
  - 'Godot voxel'
  - 'Effekseer Godot'
  - 'Godot navigation'
---

# Godot 3D Stack

Facts below were read from each project's README or docs in December 2026.
Versions move; confirm against the release notes of the version you install.

## Physics: Jolt

- Built into Godot since **4.4**. Enable it in Project Settings > Physics > 3D >
  Physics Engine = `Jolt Physics`, then save and restart.
- The older `godot-jolt` extension is in maintenance mode (Godot 4.3-4.6).
  Prefer the built-in module on 4.4+.
- The built-in module does not have the extension's substitute joints
  (`JoltHingeJoint3D` and others), and some joint soft-limit properties are
  unsupported. Check joints before switching an existing project.
- Licence: MIT.

## Terrain: Terrain3D (TokisanGames)

- C++ GDExtension; works with official Godot builds.
- Install from AssetLib (search `Terrain3D`, install `addons` and `demo`, enable
  the plugin, open `demo/Demo.tscn`) or copy `addons` and `demo` from a release
  zip.
- Upgrade: close Godot and delete `addons/terrain_3d` before copying the new
  version.
- Limits: 64x64 m to 65.5x65.5 km, up to 32 textures, 10 LODs.
- Supported Godot version: per release notes. Licence: MIT.

## Voxels: godot_voxel (Zylann)

- Blocky and smooth (Transvoxel) terrain with LOD, instancer and streaming.
- Two editions:
  - **Module:** a custom Godot build. Needs the matching custom **export
    templates**, or exported games fail to open scenes.
  - **GDExtension:** works with official Godot 4.4.1 or later; less tested.
- GPU features need compute shaders (Forward+ renderer). C#/Mono builds do not
  work out of the box.
- Licence: MIT.

## Effects: Effekseer

- Particle-effect editor with runtimes for Godot, Unity, Unreal, WebGL and more.
  Godot 4 runtime: `effekseer/EffekseerForGodot4`; install steps are in its help
  site (`effekseer.github.io/Help_Godot/v4`).
- Do not ship from Effekseer's `master` branch; the project says it is the
  development branch. Use a release.
- Licence: MIT for both.

## Navigation: Recast

- Godot vendors recastnavigation (1.6.0 at last check) for navmesh baking. Use
  `NavigationRegion3D` and `NavigationAgent3D`; no separate install.
- Use Recast directly only for a custom engine or tooling. Licence: Zlib.

## Agent workflow

- `.gd`, `.tscn` and `.tres` are text: the agent edits them directly. Keep
  scenes small so diffs stay reviewable.
- Prove changes headless: `godot --headless --path . <test scene>` with a scene
  that exits with a status code. Confirm flags with `godot --help` for the
  installed version.
- Record each addon's version and licence in the game's design and asset ledger.
  See the `gamedev-playbook` plugin's `asset-ledger` skill.

## Related

`game-engine-helper`, `game-editor-mcp-bridges`, `game-asset-pipeline`,
`workflow-gamedev-playbook`.
