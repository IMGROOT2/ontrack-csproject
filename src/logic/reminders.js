import { taskTitle } from './format.js'

export const REMINDER_HOUR = 16
export const MAX_DAYS_BEFORE = 14
export const DEFAULT_REMINDER_DAYS = { Homework: [1], Quiz: [3, 1], Test: [3, 1], Project: [3, 1] }

const DAY_MS = 24 * 60 * 60 * 1000

// Time zones: the reminder script runs on a UTC server, so it works out dates and times in the student's zone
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

// The moment it's a given clock time in a time zone, like 4:00 PM on Dec 3 in New York.
// Starts by pretending the zone is UTC, then moves by however far off the zone's clock reads.
// A second pass fixes the hour when daylight saving starts or ends in between.
export function zonedDate(year, month, day, hour, timeZone) {
  const wanted = Date.UTC(year, month - 1, day, hour)
  let guess = wanted
  for (let i = 0; i < 2; i++) {
    const shown = partsIn(new Date(guess), timeZone)
    guess += wanted - Date.UTC(shown.year, shown.month - 1, shown.day, shown.hour, shown.minute, shown.second)
  }
  return new Date(guess)
}

// Reminders due: which "days before" reminders for a task should go out now (SEND_REMINDERS, SC7)
export function remindersDue(task, reminderDays, timeZone, now) {
  if (task.completed || !task.dueDate) return []
  const due = calendarDateIn(task.dueDate, timeZone)
  const sent = task.remindersSent || []
  const days = [...new Set(reminderDays[task.type] || [])]

  return days.filter((n) => {
    const sendTime = zonedDate(due.year, due.month, due.day - n, REMINDER_HOUR, timeZone)
    const late = now - sendTime
    // Send from 4:00 PM until a day later, so missed runs never say "due in 3 days" after it's due
    return late >= 0 && late < DAY_MS && task.createdAt < sendTime && !sent.includes(n)
  })
}

export function reminderMessage(task, n) {
  const when = n === 1 ? 'tomorrow' : `in ${n} days`
  return `${taskTitle(task)} is due ${when}`
}

// Settings check: each reminder is 1 to 14 days before
export function isValidDaysBefore(value) {
  return Number.isInteger(value) && value >= 1 && value <= MAX_DAYS_BEFORE
}
