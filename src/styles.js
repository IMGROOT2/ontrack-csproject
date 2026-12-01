// Shared looks from the mockups: white buttons with a dark border, or grey for the main action.
// Colors come from the variables in main.css, so they switch with dark mode.
const BUTTON_BASE = 'inline-flex items-center justify-center rounded-sm border border-line px-2 py-1 text-sm whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:py-1.5 sm:text-base'

export const BUTTON = `${BUTTON_BASE} bg-paper enabled:hover:bg-tint`
export const LINK_BUTTON = `${BUTTON_BASE} bg-paper hover:bg-tint`
export const MAIN_BUTTON = 'inline-flex items-center justify-center rounded-sm border border-line bg-fill px-5 py-2 whitespace-nowrap transition-colors enabled:hover:bg-fill-hover disabled:cursor-not-allowed disabled:opacity-60'
export const INPUT = 'rounded-sm border bg-paper px-3 py-2 placeholder:text-faint focus:outline-2 focus:outline-offset-1 focus:outline-ink disabled:cursor-not-allowed disabled:opacity-50'
export const SELECT = `${INPUT} border-line h-10.5`

// Priority colors (SC6)
export const DOT_COLORS = { red: 'bg-red-600', yellow: 'bg-yellow-400', green: 'bg-green-600' }
export const PRIORITY_LABELS = { red: 'High priority', yellow: 'Medium priority', green: 'Low priority' }
