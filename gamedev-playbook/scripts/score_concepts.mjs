#!/usr/bin/env node
// Validate concept/concepts.json against concept/evidence.jsonl, compute the
// fun x buildability quadrant per concept and render concept/board.md.
// Usage: score_concepts.mjs <game_dir>
// Exit 0 = board rendered clean, 1 = rendered with validation problems,
// 2 = could not render.
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {BUILD, FUN, THRESHOLD, hash, readJson, readJsonl} from './lib.mjs'

const dir = process.argv[2]
if (!dir) {
  console.error('usage: score_concepts.mjs <game_dir>')
  process.exit(2)
}
const file = join(dir, 'concept', 'concepts.json')
const loaded = readJson(file)
if (loaded.missing || loaded.error) {
  console.error(loaded.error ?? `missing ${file}`)
  process.exit(2)
}
const data = loaded.value
const concepts = Array.isArray(data.concepts) ? data.concepts : []
if (!concepts.length) {
  console.error(`${file}: no concepts`)
  process.exit(2)
}

const evidence = readJsonl(join(dir, 'concept', 'evidence.jsonl'))
const known = new Set(evidence.filter(e => !e.bad).map(e => e.id))
const problems = evidence
  .filter(e => e.bad)
  .map(e => `evidence.jsonl: unparseable line (${e.id})`)
const questions = []

function axis(c, name, criteria) {
  const scores = []
  for (const k of criteria) {
    const s = c[name]?.[k]
    if (!s || s.score === undefined || s.score === null) {
      questions.push(`${c.id} ${c.title}: no evidence yet for \`${k}\``)
      continue
    }
    if (!Number.isFinite(s.score) || s.score < 1 || s.score > 5) {
      problems.push(`${c.id} ${k}: score must be 1-5, got ${s.score}`)
      continue
    }
    const ids = Array.isArray(s.evidence) ? s.evidence : []
    if (!ids.length) problems.push(`${c.id} ${k}: score cites no evidence`)
    for (const id of ids)
      if (!known.has(id)) problems.push(`${c.id} ${k}: unknown evidence ${id}`)
    scores.push(s.score)
  }
  // Fewer than half the criteria scored means the axis is a guess.
  const confident = scores.length * 2 >= criteria.length
  const mean = scores.length
    ? scores.reduce((a, b) => a + b, 0) / scores.length
    : null
  return {mean, confident, scored: scores.length, of: criteria.length}
}

const QUADRANTS = ['Make it', 'Big bet', 'Filler', 'Pass']
const rows = concepts.map(c => {
  if (!c.id || !c.title) problems.push('concept without id or title')
  const fun = axis(c, 'fun', FUN)
  const build = axis(c, 'build', BUILD)
  let quadrant = 'Unscored'
  if (fun.mean !== null && build.mean !== null) {
    const hf = fun.mean >= THRESHOLD
    const hb = build.mean >= THRESHOLD
    quadrant = hf ? (hb ? 'Make it' : 'Big bet') : hb ? 'Filler' : 'Pass'
  }
  let overridden = false
  const o = c.override
  if (o?.quadrant) {
    if (!QUADRANTS.includes(o.quadrant))
      problems.push(`${c.id}: override quadrant must be one of ${QUADRANTS}`)
    else if (!o.reason?.trim())
      problems.push(`${c.id}: override needs a reason`)
    else {
      quadrant = o.quadrant
      overridden = true
    }
  }
  if (!fun.confident || !build.confident)
    questions.push(`${c.id} ${c.title}: placement is low-confidence`)
  return {c, fun, build, quadrant, overridden}
})

const order = q => [...QUADRANTS, 'Unscored'].indexOf(q)
rows.sort(
  (a, b) =>
    order(a.quadrant) - order(b.quadrant) ||
    (b.fun.mean ?? 0) +
      (b.build.mean ?? 0) -
      ((a.fun.mean ?? 0) + (a.build.mean ?? 0))
)

const fmt = a =>
  a.mean === null ? 'n/a' : `${a.mean.toFixed(1)} (${a.scored}/${a.of})`
const rec = data.recommendation ?? {}
const out = [
  `# Concept board: ${data.game ?? ''}`.trim(),
  '',
  'Fun potential x buildability. Threshold 3.0 on each axis. A score without',
  'evidence is not counted; it becomes an open question below.',
  '',
  '| Rank | Id | Concept | Fun | Build | Quadrant |',
  '| --- | --- | --- | --- | --- | --- |',
  ...rows.map(
    (r, i) =>
      `| ${i + 1} | ${r.c.id} | ${r.c.title} | ${fmt(r.fun)} | ${fmt(r.build)} | ${r.quadrant}${r.overridden ? ' (override)' : ''} |`
  ),
  '',
  '## Concepts',
  '',
  ...rows.flatMap(r => [
    `### ${r.c.id} ${r.c.title}`,
    '',
    r.c.hook ?? '_no hook written_',
    '',
    ...(r.c.first_slice ? [`First slice: ${r.c.first_slice}`, ''] : []),
    ...(r.overridden ? [`Override reason: ${r.c.override.reason}`, ''] : []),
  ]),
  '## Recommendation',
  '',
  `- Make first: ${rec.make_first ?? '_not written_'}`,
  `- Not now: ${rec.not_now ?? '_not written_'}`,
  `- Prove before committing: ${rec.prove ?? '_not written_'}`,
  '',
  ...(questions.length
    ? ['## Open questions', '', ...questions.map(q => `- ${q}`), '']
    : []),
  ...(problems.length
    ? ['## Validation problems', '', ...problems.map(p => `- ${p}`), '']
    : []),
  '## Review gate',
  '',
  'A person fills this in. The playbook never sets approval.',
  '',
  '- [ ] I read every concept and its evidence, not only the ranking',
  '- [ ] The first slice of the chosen concept fits the time budget in game.md',
  '- [ ] Any override above has a reason I would defend',
  '',
  'approved: false',
  'reviewer:',
  `board-hash: ${hash(file)}`,
  '',
]
writeFileSync(join(dir, 'concept', 'board.md'), out.join('\n'))
console.log(
  `rendered concept/board.md: ${rows.length} concepts, ` +
    `${questions.length} open questions, ${problems.length} problems`
)
for (const p of problems) console.log(`ERROR ${p}`)
process.exit(problems.length ? 1 : 0)
