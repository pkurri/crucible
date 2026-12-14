# gamedev-playbook

A Claude Code plugin: a phase-gated playbook for making and shipping a game,
from a one-line ask to a released build and its patches. See
[PLAYBOOK.md](PLAYBOOK.md) for the lifecycle and [DECISIONS.md](DECISIONS.md)
for why each rule exists.

## Install

From the Crucible repo root:

```bash
claude plugin marketplace add ./gamedev-playbook
claude plugin install gamedev-playbook@gamedev-playbook-local
```

Or, inside Claude Code: `/plugin marketplace add ./gamedev-playbook`, then
`/plugin install gamedev-playbook@gamedev-playbook-local`.

Requires Node.js 18 or later for the gate scripts. No npm dependencies.

## Use

```text
/gamedev-playbook:brief orbit-courier "a short physics game about delivering parcels between planets, web, 6 weeks of evenings"
/gamedev-playbook:concept
# read games/orbit-courier/concept/board.md, tick, approve
/gamedev-playbook:design
/gamedev-playbook:prototype
# play it; write fun: yes|no|pivot in prototype/verdict.md, approve
/gamedev-playbook:build            # one acceptance criterion per run
/gamedev-playbook:playtest
/gamedev-playbook:harden
/gamedev-playbook:ship
/gamedev-playbook:status           # any time
```

`/gamedev-playbook:gamedev <slug> <notes>` chains everything and stops at each
gate.

## Contents

| Path         | What                                                                 |
| ------------ | -------------------------------------------------------------------- |
| `commands/`  | 11 slash commands, one per phase plus status and the chain           |
| `skills/`    | 12 phase skills                                                      |
| `agents/`    | 4 read-only subagents                                                |
| `scripts/`   | `gate.mjs` (5 gates) and `score_concepts.mjs` (concept board)        |
| `templates/` | every artifact the phases write                                      |
| `tests/`     | `node --test tests/gate.test.mjs` walks a fixture through every gate |
