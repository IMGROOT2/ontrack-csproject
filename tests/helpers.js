// The test plan's "today" is Wed, Dec 2, 2026 (TC03 expects "tomorrow" to be Dec 3)
export const TODAY = new Date(2026, 11, 2)

// "2026-12-03", so dates are easy to compare and read in failures
export function ymd(date) {
  if (!date) return null
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}
