import { taskTitle } from './format.js'

export const REMINDER_HOUR = 16
export const MAX_DAYS_BEFORE = 14
export const DEFAULT_REMINDER_DAYS = { Homework: [1], Quiz: [3, 1], Test: [3, 1], Project: [3, 1] }

const DAY_MS = 24 * 60 * 60 * 1000

// Time zone helpers: the script runs in UTC, so dates are worked out in the student's zone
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

export function calendarDateIn(date, timeZone) {
  const { year, month, day } = partsIn(date, timeZone)
  return { year, month, day }
}

// Turns a clock time in a time zone (like 4 PM in New York) into a Date.
// Guesses with UTC, corrects by the zone's offset, then checks again for daylight saving.
export function zonedDate(year, month, day, hour, timeZone) {
  const wanted = Date.UTC(year, month - 1, day, hour)
  let guess = wanted
  for (let i = 0; i < 2; i++) {
    const shown = partsIn(new Date(guess), timeZone)
    guess += wanted - Date.UTC(shown.year, shown.month - 1, shown.day, shown.hour, shown.minute, shown.second)
  }
  return new Date(guess)
}

// Which reminders for a task are due right now (SEND_REMINDERS, SC7)
export function remindersDue(task, reminderDays, timeZone, now) {
  if (task.completed || !task.dueDate) return []
  const due = calendarDateIn(task.dueDate, timeZone)
  const sent = task.remindersSent || []
  const days = [...new Set(reminderDays[task.type] || [])]

  return days.filter((n) => {
    const sendTime = zonedDate(due.year, due.month, due.day - n, REMINDER_HOUR, timeZone)
    const late = now - sendTime
    // only send within a day of 4 PM so a late run doesn't send an old reminder
    // a task added after 4 PM still gets that day's reminder at the next hourly run
    return late >= 0 && late < DAY_MS && !sent.includes(n)
  })
}

// Days left until the due date in the student's time zone (0 = due today)
export function daysUntilDue(task, timeZone, now) {
  const due = calendarDateIn(task.dueDate, timeZone)
  const today = calendarDateIn(now, timeZone)
  const dueDay = Date.UTC(due.year, due.month - 1, due.day)
  const todayDay = Date.UTC(today.year, today.month - 1, today.day)
  return Math.round((dueDay - todayDay) / DAY_MS)
}

// Uses the days actually left, since a task added late can get its reminder on the due day
export function reminderMessage(task, days) {
  let when = `in ${days} days`
  if (days === 1) when = 'tomorrow'
  if (days === 0) when = 'today'
  return `${taskTitle(task)} is due ${when}`
}

// Settings check: 1 to 14 days before
export function isValidDaysBefore(value) {
  return Number.isInteger(value) && value >= 1 && value <= MAX_DAYS_BEFORE
}
