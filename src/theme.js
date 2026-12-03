import { reactive } from 'vue'

const KEY = 'ontrack-theme'

// Dark mode: uses the saved choice, or the device setting if there isn't one (SC10)
export const theme = reactive({
  dark: document.documentElement.classList.contains('dark'),
})

function savedTheme() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

function apply(dark) {
  theme.dark = dark
  document.documentElement.classList.toggle('dark', dark)
}

export function toggleTheme() {
  apply(!theme.dark)
  try {
    localStorage.setItem(KEY, theme.dark ? 'dark' : 'light')
  } catch {
    // private windows can block storage
  }
}

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
  if (!savedTheme()) apply(event.matches)
})
