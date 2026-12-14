---
name: asset-ledger
description:
  Keep assets/ledger.csv as the provenance record for every shipped asset -
  source, author, licence, AI tool used and commercial permission - and clear it
  with the asset-auditor before release. Covers licences of common game addons
  and AI-generated art, music and voice. Used by /ship and every slice that adds
  an asset.
---

# Asset ledger

Every file the player downloads that someone made (art, audio, models, fonts,
video, shaders, third-party code) has one row in `assets/ledger.csv`:

```text
path,source,author,license,ai_tool,commercial_ok,notes
```

- `license`: the licence name or "own work". "unknown" closes the ship gate.
- `ai_tool`: the model or service if generated. In `notes`, link the tool's
  output terms as read on the generation date. Music, voice and anything
  resembling a real person carry the most risk.
- `commercial_ok`: `yes` only when the licence allows the planned use.

## Common licences in this space

Verify each against the project's LICENSE file at the version you use.

| Component                     | Licence                                                         |
| ----------------------------- | --------------------------------------------------------------- |
| Jolt Physics                  | MIT                                                             |
| Terrain3D                     | MIT                                                             |
| godot_voxel                   | MIT                                                             |
| Effekseer, EffekseerForGodot4 | MIT                                                             |
| Recast Navigation             | Zlib                                                            |
| ACE-Step 1.5 (code)           | MIT; check the model weights' terms too                         |
| mcp-for-blender               | GPL-3.0-or-later from 2.4.0 (a tool; its output is not covered) |

Permissive licences (MIT, Zlib, Apache-2.0) still require the notice in the
credits or a licences screen.

## Before /ship

Run the `asset-auditor` subagent. Fix every orphan, ghost and unclear row.
Copyleft code linked into the build and generated music or voice go to the
person as decisions.
