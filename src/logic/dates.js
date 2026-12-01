const DAY_MS = 24 * 60 * 60 * 1000

// Midnight at the start of the date's day, in the student's own time zone
export function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

// Whole calendar days from one date to another (negative if "to" is in the past).
// Rounding handles the 23 or 25 hour days when clocks change.
export function daysBetween(from, to) {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS)
}

// Monday = 0 ... Sunday = 6, like WEEKDAY() in the pseudocode (JavaScript's getDay() starts on Sunday)
export function weekdayIndex(date) {
  return (date.getDay() + 6) % 7
}

// month is 1 to 12
export function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

// "Thu, Dec 3", with the year added when it isn't this year: "Fri, Jan 8, 2027"
export function formatDue(date, now) {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  })
}
