// "today" in the test plan: Wed, Dec 2, 2026
export const TODAY = new Date(2026, 11, 2)

export function ymd(date) {
  if (!date) return null
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}
