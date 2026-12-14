// Shared helpers for the gamedev-playbook scripts. No dependencies.
import {createHash} from 'node:crypto'
import {existsSync, readFileSync} from 'node:fs'

export const FUN = ['hook', 'loop_depth', 'audience_fit', 'differentiation']
export const BUILD = [
  'scope_fit',
  'engine_fit',
  'asset_load',
  'tech_risk',
  'testability',
  'platform_fit',
]
export const THRESHOLD = 3.0

export const read = p => (existsSync(p) ? readFileSync(p, 'utf8') : null)

export const hash = p =>
  createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 12)

export function readJson(p) {
  const t = read(p)
  if (t === null) return {missing: true}
  try {
    return {value: JSON.parse(t)}
  } catch (e) {
    return {error: `${p}: invalid JSON (${e.message})`}
  }
}

export function readJsonl(p) {
  const t = read(p)
  if (t === null) return []
  return t
    .split('\n')
    .filter(l => l.trim())
    .map((l, i) => {
      try {
        return JSON.parse(l)
      } catch {
        return {id: `__bad_line_${i + 1}`, bad: true}
      }
    })
}

// Ids such as F-1, P-2, AC-3 declared as list items or headings in a file.
export function declaredIds(text, prefix) {
  const re = new RegExp(`^(?:[-*]|#{2,4})\\s+\\**(${prefix}-\\d+)\\b`, 'gm')
  return [...new Set([...text.matchAll(re)].map(m => m[1]))]
}

// Minimal CSV reader: handles quoted fields and doubled quotes.
export function parseCsv(text) {
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === ',') {
      row.push(cell)
      cell = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(cell)
      cell = ''
      if (row.some(v => v.trim())) rows.push(row)
      row = []
    } else cell += c
  }
  row.push(cell)
  if (row.some(v => v.trim())) rows.push(row)
  if (!rows.length) return []
  const head = rows[0].map(h => h.trim())
  return rows
    .slice(1)
    .map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])))
}
