// Reminder timing from SEND_REMINDERS in the Criterion C pseudocode (SC7).
// Used by the settings screen and by reminders/send-reminders.js, which runs every hour.
import { taskTitle } from './format.js'

export const REMINDER_HOUR = 16 // 4:00 PM, in the student's time zone
export const MAX_DAYS_BEFORE = 14
export const DEFAULT_REMINDER_DAYS = { Homework: [1], Quiz: [3, 1], Test: [3, 1], Project: [3, 1] }

const DAY_MS = 24 * 60 * 60 * 1000

function partsIn(date, timeZone) {
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  })
  const parts = {}
  for (const { type, value } of format.formatToParts(date)) parts[type] = Number(value)
  return parts
}

// The calendar date of a moment in a time zone. The script runs on a server in UTC,
// so it needs this to know which day a task is due for the student.
export function calendarDateIn(date, timeZone) {
  const { year, month, day } = partsIn(date, timeZone)
  return { year, month, day }
}

// The moment it is a given clock time in a time zone, like 4:00 PM on Dec 3 in New York.
// Starts by pretending the time zone is UTC, then corrects by however far off the clock reads.
// Day numbers past the end of a month roll over, so day - 3 works across months.
export function zonedDate(year, month, day, hour, timeZone) {
  const wanted = Date.UTC(year, month - 1, day, hour)
  let guess = wanted
  for (let i = 0; i < 2; i++) {
    const shown = partsIn(new Date(guess), timeZone)
    guess += wanted - Date.UTC(shown.year, shown.month - 1, shown.day, shown.hour, shown.minute, shown.second)
  }
  return new Date(guess)
}

// Which "days before" reminders for this task should be sent right now.
// Same checks as the pseudocode, plus one: a reminder more than a day late is skipped,
// so a script that missed runs doesn't say "due in 3 days" after the task is due.
export function remindersDue(task, reminderDays, timeZone, now) {
  if (task.completed || !task.dueDate) return []
  const due = calendarDateIn(task.dueDate, timeZone)
  const sent = task.remindersSent || []
  const days = [...new Set(reminderDays[task.type] || [])]

  return days.filter((n) => {
    const sendTime = zonedDate(due.year, due.month, due.day - n, REMINDER_HOUR, timeZone)
    const late = now - sendTime
    return late >= 0 && late < DAY_MS && task.createdAt < sendTime && !sent.includes(n)
  })
}

export function reminderMessage(task, n) {
  const when = n === 1 ? 'tomorrow' : `in ${n} days`
  return `${taskTitle(task)} is due ${when}`
}

export function isValidDaysBefore(value) {
  return Number.isInteger(value) && value >= 1 && value <= MAX_DAYS_BEFORE
}
