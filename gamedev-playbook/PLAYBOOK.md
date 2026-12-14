# gamedev-playbook

A phase-gated way to make and ship a game with Claude Code. It follows the shape
of the fde-playbook (each phase ends in an artifact, gates are checked by a
script, people approve) and swaps the client-discovery parts for what games
need: a fun verdict from a human, measurable fun criteria, a bot that plays,
performance budgets and asset provenance.

**The standard.** Playable before pretty. Fun is decided by a person who played
the build. Every other claim has a number and a source.

## How the kit is built

- One lead agent does the work and owns every write.
- Know-how lives in skills; commands are thin.
- Subagents are read-only and exist for one of two reasons:
  - **Context isolation:** `playtest-analyst` reads raw logs and notes.
  - **Independent check:** `fun-critic`, `asset-auditor`, `build-verifier`.
- Gates are code (`scripts/gate.mjs`), so "is it ready?" has one answer.
- The agent never sets an approval, writes a fun verdict, merges, uploads or
  submits.

## Lifecycle

Games live in `./games/<slug>/`. A phase does not start until the previous gate
is open.

| #   | Phase     | Command      | Skills                               | Gate                                                           |
| --- | --------- | ------------ | ------------------------------------ | -------------------------------------------------------------- |
| 0   | Brief     | `/brief`     | game-brief                           | `game.md`                                                      |
| 1   | Concept   | `/concept`   | concept-board                        | `concept/board.md` approved, hash matches (`concept`)          |
| 2   | Design    | `/design`    | game-pillars, engine-and-tooling     | PILLARS, design, plan traces every F-n, budgets (`design`)     |
| 3   | Prototype | `/prototype` | greybox-prototype, headless-playtest | `prototype/verdict.md` with `fun: yes`, approved (`prototype`) |
| 4   | Build     | `/build`     | vertical-slice, headless-playtest    | one reviewed PR per AC; a person merges                        |
| 5   | Playtest  | `/playtest`  | playtest-evidence                    | every must F-n and AC passes with evidence (`build`)           |
| 6   | Harden    | `/harden`    | game-hardening                       | every budget measured with a source and within limit (`build`) |
| 7   | Ship      | `/ship`      | asset-ledger, release-targets        | ledger clean, checklist approved (`ship`)                      |
| 8   | Live      | `/liveops`   | live-ops                             | each fix has a reproducing seed or save                        |

`/status` shows where a game is. `/gamedev` chains every phase and stops at each
human gate. Commands are namespaced: `/gamedev-playbook:concept`.

Check a gate by hand: `node scripts/gate.mjs <phase> games/<slug>`. Exit 0 is
open, 1 is closed with reasons.

## The concept board (phase 1)

1. Evidence goes in `concept/evidence.jsonl`, each line with a source.
2. 3-6 original concepts, each with a hook and a first slice.
3. Score fun potential (hook, loop depth, audience fit, differentiation) and
   buildability (scope, engine fit, asset load, tech risk, testability, platform
   fit) 1-5, citing evidence. No evidence, no score: it becomes an open
   question.
4. `scripts/score_concepts.mjs` validates citations, places each concept in
   **Make it**, **Big bet**, **Filler** or **Pass** (threshold 3.0 per axis),
   ranks them and renders `board.md` with a review gate and a hash of the input.
5. A person reads it, may override with a reason, ticks the boxes and approves.
   Editing `concepts.json` afterwards closes the gate.

## The fun gate (phase 3)

The prototype is greybox and time-boxed. A bot runs 20 seeded runs, the
`fun-critic` reviews it against the pillars, then a person plays it and writes
`fun: yes | no | pivot`. Only `yes` opens the gate. `no` is a good result: it
cost the prototype hours instead of the build hours.

## Rules across every phase

- Fun criteria and budgets are written before results exist. Changing a
  threshold later is a decision with a reason in design.md, never part of a
  slice.
- Game rules are testable without rendering: seeded RNG, fixed timestep,
  controlled clock, serialisable state.
- Seeds are only added, never removed.
- Every shipped asset has a ledger row in the commit that adds it.
- Concepts and assets are original. Genres and mechanics are shared; another
  game's name, characters, art, music and levels are not.
- Stop and ask before: adding an engine addon or dependency, paid generation or
  API spend, installing an agent studio template into the game repo, running a
  bridge tool that executes arbitrary editor code outside the agreed list, and
  any upload, submission or publish.

## Related skills in the Crucible pack

`game-engine-helper`, `godot-3d-stack`, `game-editor-mcp-bridges`,
`game-ai-asset-generation`, `douyin-mini-games`, `phaser-game-builder`,
`three-js-game`, `multiplayer-game-networking`, `game-asset-pipeline`,
`game-qa-playtesting`, `gaming-studio`, `unreal-game-builder`,
`workflow-epic-games-store-release`, `workflow-play-store-release`,
`workflow-app-store-release`.
