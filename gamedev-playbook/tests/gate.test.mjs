// Walks one fixture game through every gate. Run: node --test tests/
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdirSync, mkdtempSync, readFileSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname, join} from 'node:path'
import {test} from 'node:test'
import {fileURLToPath} from 'node:url'

const scripts = join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts')
const dir = mkdtempSync(join(tmpdir(), 'gamedev-playbook-'))
const put = (rel, body) => {
  mkdirSync(dirname(join(dir, rel)), {recursive: true})
  writeFileSync(
    join(dir, rel),
    typeof body === 'string' ? body : JSON.stringify(body, null, 2)
  )
}
const run = (script, ...args) => {
  const r = spawnSync(process.execPath, [join(scripts, script), ...args], {
    encoding: 'utf8',
  })
  return {code: r.status, out: r.stdout + r.stderr}
}
const gate = phase => run('gate.mjs', phase, dir)
const approve = rel => {
  const t = readFileSync(join(dir, rel), 'utf8')
  put(
    rel,
    t
      .replaceAll('- [ ]', '- [x]')
      .replace('approved: false', 'approved: true')
      .replace(/^reviewer:.*$/m, 'reviewer: sam')
  )
}
const score = (n, evidence = ['E-1']) => ({score: n, evidence, why: 'x'})
const concepts = {
  game: 'fixture',
  concepts: [
    {
      id: 'C-1',
      title: 'Orbit courier',
      hook: 'Deliver parcels by slingshotting around planets.',
      fun: {hook: score(5), loop_depth: score(4), audience_fit: score(4)},
      build: {
        scope_fit: score(4),
        engine_fit: score(5),
        asset_load: score(4),
        testability: score(5),
      },
    },
    {
      id: 'C-2',
      title: 'Open-world MMO',
      fun: {hook: score(4), loop_depth: score(4)},
      build: {scope_fit: score(1), tech_risk: score(1), asset_load: score(1)},
    },
  ],
}

test('concept gate needs a rendered, approved, unchanged board', () => {
  assert.equal(gate('concept').code, 1)
  put('concept/evidence.jsonl', '{"id":"E-1","quote":"q","source":"s"}\n')
  put('concept/concepts.json', concepts)
  const r = run('score_concepts.mjs', dir)
  assert.equal(r.code, 0, r.out)
  const board = readFileSync(join(dir, 'concept/board.md'), 'utf8')
  assert.match(board, /C-1 \| Orbit courier \| 4\.3 \(3\/4\) .* Make it/)
  assert.match(board, /C-2 \| Open-world MMO .* Big bet/)
  assert.match(board, /no evidence yet for `differentiation`/)
  assert.match(gate('concept').out, /approved: true/)
  approve('concept/board.md')
  assert.equal(gate('concept').code, 0, gate('concept').out)
})

test('editing concepts after approval closes the gate again', () => {
  const edited = structuredClone(concepts)
  edited.concepts[0].title = 'Orbit courier 2'
  put('concept/concepts.json', edited)
  assert.match(gate('concept').out, /changed since board\.md was rendered/)
  put('concept/concepts.json', concepts)
  assert.equal(gate('concept').code, 0)
})

test('a score citing unknown evidence is a validation problem', () => {
  const bad = structuredClone(concepts)
  bad.concepts[0].fun.hook = score(5, ['E-404'])
  put('concept/concepts.json', bad)
  const r = run('score_concepts.mjs', dir)
  assert.equal(r.code, 1)
  assert.match(r.out, /unknown evidence E-404/)
  put('concept/concepts.json', concepts)
  run('score_concepts.mjs', dir)
  approve('concept/board.md')
})

test('design gate traces every fun criterion into the playtest plan', () => {
  put(
    'PILLARS.md',
    [
      '## Pillars',
      '- **P-1** Momentum is the toy',
      '## Core loop',
      'aim, release, arrive',
      '## Fun criteria',
      '- **F-1** a new player completes a delivery in 90 s',
      '- **F-2** players start a second run unprompted',
      '## Acceptance criteria',
      '- **AC-1** a run can be completed start to finish',
      '## Out of scope',
      'multiplayer',
      '## Non-negotiables',
      'no dark patterns',
    ].join('\n')
  )
  put(
    'design.md',
    '## Engine and stack\n## Systems\n## Content plan\n## Budgets\n## Agent tooling\n## Decisions\n'
  )
  put('playtest/plan.md', 'F-1 bot: time to first delivery\n')
  put('budgets.json', {
    budgets: [{id: 'fps_p5', limit: 55, direction: 'min'}],
  })
  assert.match(gate('design').out, /does not say how F-2 is measured/)
  put('playtest/plan.md', 'F-1 bot run\nF-2 human sessions\n')
  assert.equal(gate('design').code, 0, gate('design').out)
})

test('prototype gate opens only on a person saying fun: yes', () => {
  put(
    'prototype/verdict.md',
    'fun: pivot\n- [ ] I played it myself\napproved: false\nreviewer:\n'
  )
  assert.match(gate('prototype').out, /only `yes` opens the gate/)
  put(
    'prototype/verdict.md',
    'fun: yes\n- [ ] I played it myself\napproved: false\nreviewer:\n'
  )
  assert.equal(gate('prototype').code, 1)
  approve('prototype/verdict.md')
  assert.equal(gate('prototype').code, 0, gate('prototype').out)
})

test('build gate needs every criterion passed and every budget measured', () => {
  const results = {
    criteria: [
      {id: 'F-1', pass: true, measured: 71, evidence: 'playtest/runs/1.json'},
      {id: 'F-2', pass: false, measured: '2/6', evidence: 'playtest/sessions/'},
    ],
    acceptance: [{id: 'AC-1', pass: true}],
  }
  put('playtest/results.json', results)
  const closed = gate('build').out
  assert.match(closed, /fun criterion F-2 did not pass/)
  assert.match(closed, /budget fps_p5 has not been measured/)
  results.criteria[1].pass = true
  put('playtest/results.json', results)
  put('budgets.json', {
    budgets: [
      {id: 'fps_p5', limit: 55, direction: 'min', measured: 48, source: 'r'},
    ],
  })
  assert.match(gate('build').out, /measured 48, limit min 55/)
  put('budgets.json', {
    budgets: [
      {id: 'fps_p5', limit: 55, direction: 'min', measured: 58, source: 'r'},
    ],
  })
  assert.equal(gate('build').code, 0, gate('build').out)
})

test('ship gate blocks an asset without an established licence', () => {
  put(
    'assets/ledger.csv',
    'path,source,author,license,ai_tool,commercial_ok\n' +
      'audio/theme.ogg,"generated, local",me,unknown,some-model,yes\n' +
      'art/ship.png,drawn in-house,me,own work,,yes\n'
  )
  put('release/checklist.md', '- [ ] store page\napproved: false\nreviewer:\n')
  const closed = gate('ship').out
  assert.match(closed, /row 2 \(audio\/theme\.ogg\): license not established/)
  assert.doesNotMatch(closed, /row 3/)
  put(
    'assets/ledger.csv',
    'path,source,author,license,ai_tool,commercial_ok\n' +
      'art/ship.png,drawn in-house,me,own work,,yes\n'
  )
  approve('release/checklist.md')
  assert.equal(gate('ship').code, 0, gate('ship').out)
})
