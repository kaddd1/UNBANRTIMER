import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DAY_MS, formatDays, formatProgress, getTermDays, getTermLengthInDays, getTermProgress, getTermStats, parseTerm } from '../src/lib/term.ts'
import { countdownConfig } from '../src/config/countdown.ts'

const term = parseTerm('2026-01-01T00:00:00Z', '2026-01-11T00:00:00Z')
const configured = parseTerm(countdownConfig.startsAt, countdownConfig.endsAt)

test('configured 90-day term uses explicit UTC+05:00 boundaries', () => {
  assert.equal(new Date(configured.start).toISOString(), '2026-10-11T19:00:00.000Z')
  assert.equal(new Date(configured.end).toISOString(), '2027-01-09T19:00:00.000Z')
  assert.equal(configured.end - configured.start, 90 * DAY_MS)
})

test('rejects invalid and reversed terms', () => {
  assert.throws(() => parseTerm('invalid', countdownConfig.endsAt))
  assert.throws(() => parseTerm(countdownConfig.startsAt, 'invalid'))
  assert.throws(() => parseTerm(countdownConfig.endsAt, countdownConfig.startsAt))
  assert.throws(() => parseTerm(countdownConfig.endsAt, countdownConfig.endsAt))
})

test('calculates progress from wall time and clamps outside the term', () => {
  assert.equal(getTermProgress(term, term.start + (term.end - term.start) / 2), 50)
  assert.equal(getTermProgress(term, term.start + (term.end - term.start) / 8), 12.5)
  assert.equal(getTermProgress(term, term.start - 1), 0)
  assert.equal(getTermProgress(term, term.end + 1), 100)
  assert.throws(() => getTermProgress(term, Number.NaN))
})

test('formats two decimals with a comma and never rounds up to 100 early', () => {
  assert.equal(formatProgress(0), '0,00%')
  assert.equal(formatProgress(12.345), '12,35%')
  assert.equal(formatProgress(getTermProgress(term, term.end - 1)), '99,99%')
  assert.equal(formatProgress(getTermProgress(term, term.end)), '100,00%')
})

test('stats split the term into served and remaining days that always add up', () => {
  const midDay = term.start + 3 * DAY_MS + DAY_MS / 4
  assert.deepEqual(getTermStats(term, midDay), {
    totalDays: 10, servedDays: 3, remainingDays: 7, remainingHours: 162, progress: 32.5,
  })
  assert.deepEqual(getTermStats(term, term.start - DAY_MS), {
    totalDays: 10, servedDays: 0, remainingDays: 10, remainingHours: 240, progress: 0,
  })
  assert.deepEqual(getTermStats(term, term.end + DAY_MS), {
    totalDays: 10, servedDays: 10, remainingDays: 0, remainingHours: 0, progress: 100,
  })
})

test('days are marked served, current with a partial fill, or ahead', () => {
  const days = getTermDays(term, term.start + 2 * DAY_MS + DAY_MS / 2)
  assert.equal(days.length, 10)
  assert.deepEqual(days.map((day) => day.state), [
    'served', 'served', 'current', 'ahead', 'ahead', 'ahead', 'ahead', 'ahead', 'ahead', 'ahead',
  ])
  assert.equal(days[2].fill, 0.5)
  assert.equal(days[2].number, 3)
  assert.equal(days[2].start, term.start + 2 * DAY_MS)
})

test('every day is served once the term is over', () => {
  const days = getTermDays(configured, configured.end)
  assert.equal(days.length, 90)
  assert.ok(days.every((day) => day.state === 'served' && day.fill === 1))
})

test('term length and day counts are phrased in Russian', () => {
  assert.equal(getTermLengthInDays(configured), 90)
  assert.equal(formatDays(90), '90 суток')
  assert.equal(formatDays(21), '21 сутки')
  assert.equal(formatDays(3), '3 суток')
})

test('a new day is current from its very first millisecond', () => {
  const days = getTermDays(term, term.start + 4 * DAY_MS)
  assert.equal(days[3].state, 'served')
  assert.equal(days[4].state, 'current')
  assert.equal(days[4].fill, 0)
})
