#!/usr/bin/env node
// Check a planned Epic Games Store discount calendar against the store's
// discount rules (dev.epicgames.com/docs, read 2026-12-14). Rules change:
// confirm in the Discount Management Tool before scheduling.
// Usage: check-discounts.mjs <plan.json>
// plan.json: {"launch":"2027-03-02","priceChanges":["..."],
//   "intro":{"start":"2027-03-02","days":10,"percent":20},
//   "discounts":[{"start":"2027-05-01","days":14,"percent":30}]}
// Exit 0 = plan passes, 1 = rule violations printed, 2 = usage error.
import {readFileSync} from 'node:fs'

const DAY = 86400000
const d = s => {
  const t = Date.parse(`${s}T00:00:00Z`)
  if (Number.isNaN(t)) throw new Error(`bad date: ${s}`)
  return t
}
const fmt = t => new Date(t).toISOString().slice(0, 10)

export function check(plan) {
  const errs = []
  const launch = d(plan.launch)
  const blackouts = [[launch, launch + 30 * DAY, 'launch']]
  for (const p of plan.priceChanges ?? [])
    blackouts.push([d(p), d(p) + 30 * DAY, `price change on ${p}`])

  if (plan.intro) {
    const {start, days, percent} = plan.intro
    if (d(start) !== launch)
      errs.push('intro offer must start exactly at launch')
    if (!(percent >= 5 && percent <= 40))
      errs.push('intro offer must be 5-40% off')
    if (!(days >= 1 && days <= 14)) errs.push('intro offer must last 1-14 days')
    const end = d(start) + days * DAY
    blackouts.push([end, end + 30 * DAY, 'end of intro offer'])
  }

  const list = [...(plan.discounts ?? [])]
    .map(x => ({...x, s: d(x.start), e: d(x.start) + x.days * DAY}))
    .sort((a, b) => a.s - b.s)

  list.forEach((x, i) => {
    const tag = `discount ${x.start}`
    if (!(x.percent >= 5 && x.percent <= 95))
      errs.push(`${tag}: must be 5-95% off`)
    if (!(x.days >= 1 && x.days <= 30)) errs.push(`${tag}: must last 1-30 days`)
    for (const [bs, be, why] of blackouts)
      if (x.s < be && x.e > bs)
        errs.push(
          `${tag}: inside the 30-day blackout after ${why} (until ${fmt(be)})`
        )
    const prev = list[i - 1]
    if (prev) {
      if (x.s < prev.e) errs.push(`${tag}: overlaps discount ${prev.start}`)
      const cool = prev.days <= 7 ? 7 : prev.days
      if (x.s < prev.e + cool * DAY)
        errs.push(
          `${tag}: needs ${cool} days of cooldown after ${prev.start} (from ${fmt(prev.e + cool * DAY)})`
        )
    }
    // At most 46 discounted days in any 90-day window ending at this discount.
    const windowStart = x.e - 90 * DAY
    const used = list
      .slice(0, i + 1)
      .reduce(
        (n, y) =>
          n +
          Math.max(0, Math.min(y.e, x.e) - Math.max(y.s, windowStart)) / DAY,
        0
      )
    if (used > 46)
      errs.push(`${tag}: ${used} discounted days in a 90-day window (max 46)`)
  })
  return errs
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2]
  if (!file) {
    console.error('usage: check-discounts.mjs <plan.json>')
    process.exit(2)
  }
  let errs
  try {
    errs = check(JSON.parse(readFileSync(file, 'utf8')))
  } catch (e) {
    console.error(e.message)
    process.exit(2)
  }
  for (const e of errs) console.log(`ERROR ${e}`)
  if (!errs.length) console.log('plan passes the discount rules')
  process.exit(errs.length ? 1 : 0)
}
