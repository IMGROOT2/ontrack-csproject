import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatWeekRange, fromInputDate, startOfWeek, toInputDate } from '../src/logic/dates.js'
import { TODAY, ymd } from './helpers.js'

// Date tests: week ranges and date input conversion for the week view and edit form

test('weeks start on Monday, like the calendar mockup', () => {
  assert.equal(ymd(startOfWeek(TODAY)), '2026-11-30')
  assert.equal(ymd(startOfWeek(new Date(2026, 11, 6))), '2026-11-30') // Sunday
  assert.equal(ymd(startOfWeek(new Date(2026, 11, 7))), '2026-12-07') // Monday
})

test('week label matches the mockup', () => {
  assert.equal(formatWeekRange(new Date(2026, 10, 30), TODAY), 'Nov 30 - Dec 6')
})

test('week label shows years when it crosses into a new year', () => {
  assert.equal(formatWeekRange(new Date(2026, 11, 28), TODAY), 'Dec 28, 2026 - Jan 3, 2027')
})

test('date input values round-trip', () => {
  assert.equal(toInputDate(new Date(2027, 0, 8)), '2027-01-08')
  assert.equal(ymd(fromInputDate('2027-01-08')), '2027-01-08')
  assert.equal(fromInputDate(''), null)
  assert.equal(toInputDate(null), '')
})
