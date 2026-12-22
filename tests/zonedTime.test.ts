import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatZonedMoment, getClockReading, getUtcOffset } from '../src/lib/zonedTime.ts'
import { countdownConfig } from '../src/config/countdown.ts'

const release = Date.parse(countdownConfig.endsAt)

test('Tashkent uses its real zone and 24-hour time across UTC midnight', () => {
  const time = getClockReading('Asia/Tashkent', Date.parse('2026-10-20T19:00:00Z'))
  assert.equal(time.digital, '00:00:00')
  assert.deepEqual(time.offset, { label: 'UTC+05:00', minutes: 300 })
  assert.deepEqual(time.angles, { hour: 0, minute: 0, second: 0 })
})

test('London changes from GMT to summer time at the spring boundary', () => {
  const before = getClockReading('Europe/London', Date.parse('2026-03-29T00:59:59Z'))
  const after = getClockReading('Europe/London', Date.parse('2026-03-29T01:00:00Z'))
  assert.equal(before.digital, '00:59:59')
  assert.equal(before.offset.label, 'UTC+00:00')
  assert.equal(after.digital, '02:00:00')
  assert.equal(after.offset.label, 'UTC+01:00')
})

test('London changes back to GMT at the autumn boundary', () => {
  const before = getClockReading('Europe/London', Date.parse('2026-10-25T00:59:59Z'))
  const after = getClockReading('Europe/London', Date.parse('2026-10-25T01:00:00Z'))
  assert.equal(before.digital, '01:59:59')
  assert.equal(before.offset.minutes, 60)
  assert.equal(after.digital, '01:00:00')
  assert.equal(after.offset.minutes, 0)
})

test('negative offsets are parsed with their sign', () => {
  assert.deepEqual(getUtcOffset('America/New_York', Date.parse('2026-01-15T12:00:00Z')), {
    label: 'UTC-05:00', minutes: -300,
  })
})

test('hands include fractional seconds and correctly point at 12:30', () => {
  const time = getClockReading('Asia/Tashkent', Date.parse('2026-10-20T07:30:00.500Z'))
  assert.equal(time.digital, '12:30:00')
  assert.equal(time.angles.second, 3)
  assert.equal(time.angles.minute, 180.05)
  assert.ok(Math.abs(time.angles.hour - 15.0041666667) < 0.000001)
})

test('release moment is midnight on 10 January in Tashkent', () => {
  assert.deepEqual(formatZonedMoment(release, 'Asia/Tashkent'), {
    date: '10 января 2027',
    shortDate: '10 янв',
    numericDate: '10.01.2027',
    weekday: 'вс',
    time: '00:00',
    offset: 'UTC+05:00',
  })
})

test('the same release moment is the evening of 9 January in London', () => {
  const london = formatZonedMoment(release, 'Europe/London')
  assert.equal(london.shortDate, '9 янв')
  assert.equal(london.time, '19:00')
  assert.equal(london.offset, 'UTC+00:00')
})
