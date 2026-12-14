// Run: node --test skills/epic-store-growth/scripts/check-discounts.test.mjs
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {check} from './check-discounts.mjs'

const base = {
  launch: '2027-03-02',
  intro: {start: '2027-03-02', days: 10, percent: 20},
}

test('a clean plan passes', () => {
  assert.deepEqual(
    check({...base, discounts: [{start: '2027-04-15', days: 14, percent: 30}]}),
    []
  )
})

test('intro offer rules', () => {
  const e = check({
    ...base,
    intro: {start: '2027-03-03', days: 20, percent: 50},
  }).join('\n')
  assert.match(e, /start exactly at launch/)
  assert.match(e, /5-40%/)
  assert.match(e, /1-14 days/)
})

test('blackout after the intro offer ends', () => {
  assert.match(
    check({
      ...base,
      discounts: [{start: '2027-04-01', days: 7, percent: 20}],
    }).join(),
    /end of intro offer/
  )
})

test('cooldown equals a long discount', () => {
  const e = check({
    ...base,
    discounts: [
      {start: '2027-04-15', days: 14, percent: 30},
      {start: '2027-05-05', days: 7, percent: 30},
    ],
  }).join()
  assert.match(e, /needs 14 days of cooldown/)
})

test('46 discounted days per 90', () => {
  const e = check({
    ...base,
    discounts: [
      {start: '2027-04-15', days: 30, percent: 30},
      {start: '2027-06-14', days: 20, percent: 30},
    ],
  }).join()
  assert.match(e, /max 46/)
})

test('price change starts a blackout', () => {
  assert.match(
    check({
      launch: '2027-03-02',
      priceChanges: ['2027-06-01'],
      discounts: [{start: '2027-06-10', days: 5, percent: 10}],
    }).join(),
    /price change/
  )
})
