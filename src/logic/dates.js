// Date helpers

const DAY_MS = 24 * 60 * 60 * 1000

export function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

// rounded because of daylight saving
export function daysBetween(from, to) {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS)
}

// Monday = 0, Sunday = 6
export function weekdayIndex(date) {
  return (date.getDay() + 6) % 7
}

// day 0 of next month is the last day of this one
export function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

export function startOfWeek(date) {
  return addDays(startOfDay(date), -weekdayIndex(date))
}

export function formatWeekRange(start, now) {
  const end = addDays(start, 6)
  const showYear = start.getFullYear() !== end.getFullYear() || start.getFullYear() !== now.getFullYear()
  const options = { month: 'short', day: 'numeric', year: showYear ? 'numeric' : undefined }
  return `${start.toLocaleDateString('en-US', options)} - ${end.toLocaleDateString('en-US', options)}`
}

export function formatDue(date, now) {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  })
}

// Convert to and from the "2026-12-03" format date inputs use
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
