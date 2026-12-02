import { reactive } from 'vue'

const KEY = 'ontrack-theme'

// Dark mode: a saved choice wins, otherwise it follows the device (SC10). index.html sets the starting theme.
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
    // private windows can block storage; the toggle still works until reload
  }
}

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
  if (!savedTheme()) apply(event.matches)
})
