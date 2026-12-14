#!/usr/bin/env node
// Phase gate checker. Exit 0 = gate open, 1 = closed (reasons printed),
// 2 = usage error.
// Usage: gate.mjs <phase> <game_dir>
// Phases: concept (unlocks design), design (unlocks prototype),
// prototype (unlocks build), build (unlocks harden and ship),
// ship (unlocks release).
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {declaredIds, hash, parseCsv, read, readJson} from './lib.mjs'

const approval = (text, file) => {
  const errs = []
  if (!/^approved: true\s*$/m.test(text))
    errs.push(`a person has not set \`approved: true\` in ${file}`)
  if (!/^reviewer: \S+/m.test(text)) errs.push(`reviewer missing in ${file}`)
  for (const m of text.matchAll(/^- \[ \] (.+)$/gm))
    errs.push(`${file} unticked: ${m[1]}`)
  return errs
}

function concept(d) {
  const board = join(d, 'concept', 'concepts.json')
  const text = read(join(d, 'concept', 'board.md'))
  if (!existsSync(board) || text === null)
    return ['run /concept first (concept/concepts.json and board.md required)']
  const errs = []
  const m = text.match(/^board-hash: (\w+)/m)
  if (!m || m[1] !== hash(board))
    errs.push(
      'concepts.json changed since board.md was rendered; re-run /concept and review again'
    )
  if (text.includes('## Validation problems'))
    errs.push('concept/board.md has validation problems')
  return errs.concat(approval(text, 'concept/board.md'))
}

const SECTIONS = {
  'PILLARS.md': [
    '## Pillars',
    '## Core loop',
    '## Fun criteria',
    '## Acceptance criteria',
    '## Out of scope',
    '## Non-negotiables',
  ],
  'design.md': [
    '## Engine and stack',
    '## Systems',
    '## Content plan',
    '## Budgets',
    '## Agent tooling',
    '## Decisions',
  ],
}

function budgets(d) {
  const b = readJson(join(d, 'budgets.json'))
  if (b.missing) return {errs: ['missing budgets.json'], list: []}
  if (b.error) return {errs: [b.error], list: []}
  const list = Array.isArray(b.value.budgets) ? b.value.budgets : []
  const errs = []
  if (!list.length) errs.push('budgets.json: no budgets')
  for (const x of list) {
    if (!x.id || !Number.isFinite(x.limit))
      errs.push(`budgets.json: ${x.id ?? '?'} needs an id and a numeric limit`)
    if (!['min', 'max'].includes(x.direction))
      errs.push(`budgets.json: ${x.id ?? '?'} direction must be min or max`)
  }
  return {errs, list}
}

function design(d) {
  const errs = concept(d)
  for (const [f, needles] of Object.entries(SECTIONS)) {
    const t = read(join(d, f))
    if (t === null) {
      errs.push(`missing ${f}`)
      continue
    }
    for (const n of needles)
      if (!t.includes(n)) errs.push(`${f}: missing section ${n}`)
    if (/\bTODO\b/.test(t)) errs.push(`${f}: contains TODO`)
  }
  const pillars = read(join(d, 'PILLARS.md')) ?? ''
  const fun = declaredIds(pillars, 'F')
  if (pillars && !fun.length)
    errs.push('PILLARS.md: no fun criteria declared (F-1, F-2, ...)')
  if (pillars && !declaredIds(pillars, 'P').length)
    errs.push('PILLARS.md: no pillars declared (P-1, P-2, ...)')
  const plan = read(join(d, 'playtest', 'plan.md'))
  if (plan === null) errs.push('missing playtest/plan.md')
  else
    for (const id of fun)
      if (!new RegExp(`\\b${id}\\b`).test(plan))
        errs.push(`playtest/plan.md does not say how ${id} is measured`)
  return errs.concat(budgets(d).errs)
}

function prototype(d) {
  const errs = design(d)
  const t = read(join(d, 'prototype', 'verdict.md'))
  if (t === null) return errs.concat('missing prototype/verdict.md')
  const m = t.match(/^fun: (\w+)/m)
  if (!m) errs.push('prototype/verdict.md: no `fun:` line')
  else if (m[1] !== 'yes')
    errs.push(
      `prototype verdict is \`fun: ${m[1]}\`; only \`yes\` opens the gate (rework or return to /concept)`
    )
  return errs.concat(approval(t, 'prototype/verdict.md'))
}

function build(d) {
  const errs = prototype(d)
  const pillars = read(join(d, 'PILLARS.md')) ?? ''
  const r = readJson(join(d, 'playtest', 'results.json'))
  if (r.missing) errs.push('missing playtest/results.json (run /playtest)')
  else if (r.error) errs.push(r.error)
  else {
    const got = new Map((r.value.criteria ?? []).map(c => [c.id, c]))
    for (const id of declaredIds(pillars, 'F')) {
      const c = got.get(id)
      if (!c) errs.push(`playtest/results.json: no result for ${id}`)
      else if (!c.evidence || !String(c.evidence).trim())
        errs.push(`playtest/results.json: ${id} has no evidence path`)
      else if (c.pass !== true && c.must !== false)
        errs.push(`fun criterion ${id} did not pass (measured ${c.measured})`)
    }
    for (const id of declaredIds(pillars, 'AC')) {
      const a = (r.value.acceptance ?? []).find(x => x.id === id)
      if (!a) errs.push(`playtest/results.json: no result for ${id}`)
      else if (a.pass !== true) errs.push(`acceptance criterion ${id} failed`)
    }
  }
  const b = budgets(d)
  for (const x of b.list) {
    if (!Number.isFinite(x.measured)) {
      errs.push(`budget ${x.id} has not been measured`)
      continue
    }
    const ok = x.direction === 'min' ? x.measured >= x.limit : x.measured <= x.limit
    if (!ok)
      errs.push(
        `budget ${x.id}: measured ${x.measured}, limit ${x.direction} ${x.limit}`
      )
    if (!x.source) errs.push(`budget ${x.id}: measurement has no source`)
  }
  return errs
}

const NO = new Set(['', 'no', 'unknown', 'unclear', '?', 'tbd'])

function ship(d) {
  const errs = build(d)
  const t = read(join(d, 'assets', 'ledger.csv'))
  if (t === null) errs.push('missing assets/ledger.csv')
  else {
    const rows = parseCsv(t)
    if (!rows.length) errs.push('assets/ledger.csv has no rows')
    rows.forEach((r, i) => {
      const where = `assets/ledger.csv row ${i + 2} (${r.path || 'no path'})`
      if (NO.has((r.license ?? '').toLowerCase()))
        errs.push(`${where}: license not established`)
      if ((r.commercial_ok ?? '').toLowerCase() !== 'yes')
        errs.push(`${where}: commercial_ok is not yes`)
      if (!r.source) errs.push(`${where}: no source`)
    })
  }
  const c = read(join(d, 'release', 'checklist.md'))
  if (c === null) errs.push('missing release/checklist.md')
  else errs.push(...approval(c, 'release/checklist.md'))
  return errs
}

const phases = {concept, design, prototype, build, ship}
const [phase, dir] = process.argv.slice(2)
if (!phases[phase] || !dir) {
  console.error(`usage: gate.mjs <${Object.keys(phases).join('|')}> <game_dir>`)
  process.exit(2)
}
if (!existsSync(dir)) {
  console.error(`no such game folder: ${dir}`)
  process.exit(2)
}
const errs = phases[phase](dir)
if (errs.length) {
  console.log(`GATE CLOSED: ${phase}`)
  for (const e of errs) console.log(`- ${e}`)
  process.exit(1)
}
console.log(`GATE OPEN: ${phase}`)
