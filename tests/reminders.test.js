import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_REMINDER_DAYS, calendarDateIn, reminderMessage, remindersDue, zonedDate } from '../src/logic/reminders.js'

// Reminder tests: 4:00 PM sends in the student's time zone, with no repeats or late sends (TC11)

const NY = 'America/New_York'
const HOUR = 60 * 60 * 1000

// A due date the way the app saves it: midnight at the start of that day, student's time
const dueOn = (month, day) => zonedDate(2026, month, day, 0, NY)

test('4:00 PM on Dec 3 in New York is 21:00 UTC', () => {
  assert.equal(zonedDate(2026, 12, 3, 16, NY).toISOString(), '2026-12-03T21:00:00.000Z')
})

test('4:00 PM is right on both sides of a daylight saving change', () => {
  assert.equal(zonedDate(2026, 3, 7, 16, NY).toISOString(), '2026-03-07T21:00:00.000Z') // EST
  assert.equal(zonedDate(2026, 3, 9, 16, NY).toISOString(), '2026-03-09T20:00:00.000Z') // EDT
})

test('"3 days before Dec 2" rolls back into November', () => {
  assert.equal(zonedDate(2026, 12, 2 - 3, 16, NY).toISOString(), '2026-11-29T21:00:00.000Z')
})

test('the due day is read in the student\'s time zone', () => {
  assert.deepEqual(calendarDateIn(dueOn(12, 4), NY), { year: 2026, month: 12, day: 4 })
})

test('TC11 default reminders: homework due Dec 4, test due Dec 10, run every hour', () => {
  const created = zonedDate(2026, 12, 1, 9, NY)
  const tasks = [
    { subject: 'Math', type: 'Homework', dueDate: dueOn(12, 4), createdAt: created, remindersSent: [] },
    { subject: 'History', type: 'Test', dueDate: dueOn(12, 10), createdAt: created, remindersSent: [] },
  ]
  const sent = []
  // Every hour from Dec 1 to Dec 11, like the GitHub Actions schedule
  for (let now = created.getTime(); now < zonedDate(2026, 12, 11, 23, NY).getTime(); now += HOUR) {
    for (const task of tasks) {
      for (const n of remindersDue(task, DEFAULT_REMINDER_DAYS, NY, new Date(now))) {
        const local = new Date(now).toLocaleString('en-US', { timeZone: NY, month: 'short', day: 'numeric', hour: 'numeric' })
        sent.push(`${local}: ${reminderMessage(task, n)}`)
        task.remindersSent.push(n)
      }
    }
  }
  assert.deepEqual(sent, [
    'Dec 3, 4 PM: Math Homework is due tomorrow',
    'Dec 7, 4 PM: History Test is due in 3 days',
    'Dec 9, 4 PM: History Test is due tomorrow',
  ])
})

test('no reminder for a time that passed before the task was added', () => {
  const task = { subject: 'Math', type: 'Homework', dueDate: dueOn(12, 4), createdAt: zonedDate(2026, 12, 3, 18, NY), remindersSent: [] }
  assert.deepEqual(remindersDue(task, DEFAULT_REMINDER_DAYS, NY, zonedDate(2026, 12, 3, 19, NY)), [])
})

test('a reminder more than a day late is skipped', () => {
  const task = { subject: 'Chem', type: 'Quiz', dueDate: dueOn(12, 10), createdAt: zonedDate(2026, 12, 1, 9, NY), remindersSent: [] }
  // Dec 9 at 5 PM: the 3-day reminder (Dec 7) is 2 days late, the 1-day one is due now
  assert.deepEqual(remindersDue(task, DEFAULT_REMINDER_DAYS, NY, zonedDate(2026, 12, 9, 17, NY)), [1])
})

test('completed tasks, tasks with no due date, and sent reminders get nothing', () => {
  const base = { subject: 'Math', type: 'Homework', createdAt: zonedDate(2026, 12, 1, 9, NY), remindersSent: [] }
  const at = zonedDate(2026, 12, 3, 16, NY)
  assert.deepEqual(remindersDue({ ...base, dueDate: dueOn(12, 4), completed: true }, DEFAULT_REMINDER_DAYS, NY, at), [])
  assert.deepEqual(remindersDue({ ...base, dueDate: null }, DEFAULT_REMINDER_DAYS, NY, at), [])
  assert.deepEqual(remindersDue({ ...base, dueDate: dueOn(12, 4), remindersSent: [1] }, DEFAULT_REMINDER_DAYS, NY, at), [])
})

test('reminder messages read naturally', () => {
  const task = { subject: 'Other', type: 'Homework', text: 'read chapter 5' }
  assert.equal(reminderMessage(task, 1), 'Read chapter 5 is due tomorrow')
  assert.equal(reminderMessage({ subject: 'Math', type: 'Test' }, 3), 'Math Test is due in 3 days')
})
