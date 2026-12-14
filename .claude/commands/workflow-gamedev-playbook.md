---
name: workflow-gamedev-playbook
description: >
  Phase-gated game development playbook, modelled on the fde-playbook: brief,
  evidence-cited concept board with a human gate, pillars and measurable fun
  criteria, greybox prototype with a human fun verdict, test-first vertical
  slices, bot and human playtest evidence, budgets, asset licence ledger,
  release and live ops. Points to the gamedev-playbook plugin and runs the same
  phases without it.
triggers:
  - 'game development playbook'
  - 'make a game end to end'
  - 'is my game ready to ship'
  - 'game concept to release'
  - 'gamedev playbook'
---

# Workflow: Game Development Playbook

The full kit is the Claude Code plugin in
[`gamedev-playbook/`](../../gamedev-playbook/README.md): 11 commands, 12 phase
skills, 4 read-only subagents, a gate script and templates. Install it:

```bash
claude plugin marketplace add ./gamedev-playbook
claude plugin install gamedev-playbook@gamedev-playbook-local
```

Then `/gamedev-playbook:brief <slug> <ask>` and follow
[PLAYBOOK.md](../../gamedev-playbook/PLAYBOOK.md).

## Phases

| #   | Phase     | Gate artifact                                                      |
| --- | --------- | ------------------------------------------------------------------ |
| 0   | Brief     | `game.md`: ask in the asker's words, platform, budget, facts       |
| 1   | Concept   | `concept/board.md`: fun x buildability, evidence-cited, approved   |
| 2   | Design    | `PILLARS.md`, `design.md`, `playtest/plan.md`, `budgets.json`      |
| 3   | Prototype | `prototype/verdict.md`: a person played it and wrote `fun: yes`    |
| 4   | Build     | one reviewed PR per acceptance criterion, test first               |
| 5   | Playtest  | `playtest/results.json`: every must criterion passes with evidence |
| 6   | Harden    | every budget measured on the reference device, with a source       |
| 7   | Ship      | `assets/ledger.csv` clean, `release/checklist.md` approved         |
| 8   | Live      | every fix has a reproducing seed or save                           |

## Without the plugin

Follow the same phases by hand, using these Crucible skills per phase:

- Brief and concept: `gaming-studio`, `game-engine-helper`,
  `agency--game-development--game-designer`.
- Design: `game-engine-helper`, `godot-3d-stack`, `game-editor-mcp-bridges`,
  `unreal-game-builder`, `phaser-game-builder`, `three-js-game`,
  `multiplayer-game-networking`.
- Build and playtest: `game-qa-playtesting`, `testing`.
- Assets: `game-asset-pipeline`, `game-ai-asset-generation`.
- Unreal: `unreal-game-builder`, `unreal-performance-optimization`,
  `unreal-build-automation`, `eos-integration`.
- Release: `epic-store-growth`, `workflow-epic-games-store-release`,
  `workflow-play-store-release`, `workflow-app-store-release`,
  `douyin-mini-games`.

## The non-negotiable rules

1. A person decides fun by playing the build. Bots measure completion, pacing
   and regressions.
2. Fun criteria and budgets are set before results exist.
3. Game rules run headless with seeded RNG and a fixed timestep.
4. Every shipped asset has a provenance row.
5. Concepts are original; no recreating a specific existing game.
6. The agent never approves a gate, merges, uploads or submits.
