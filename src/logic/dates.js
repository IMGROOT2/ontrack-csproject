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

// The Monday that starts the week the date is in (the calendar runs Mon to Sun, like the mockup)
export function startOfWeek(date) {
  return addDays(startOfDay(date), -weekdayIndex(date))
}

// "Nov 30 - Dec 6". Adds years when the week crosses into a new year or isn't this year.
export function formatWeekRange(start, now) {
  const end = addDays(start, 6)
  const showYear = start.getFullYear() !== end.getFullYear() || start.getFullYear() !== now.getFullYear()
  const options = { month: 'short', day: 'numeric', year: showYear ? 'numeric' : undefined }
  return `${start.toLocaleDateString('en-US', options)} - ${end.toLocaleDateString('en-US', options)}`
}

// For <input type="date">, which uses "2026-12-03"
export function toInputDate(date) {
  if (!date) return ''
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function fromInputDate(value) {
  if (!value) return null
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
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
