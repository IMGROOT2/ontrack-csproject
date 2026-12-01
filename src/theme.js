import { reactive } from 'vue'

// Light or dark mode (SC10). index.html picks the starting theme before the page draws.
const KEY = 'ontrack-theme'

function savedTheme() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export const theme = reactive({
  dark: document.documentElement.classList.contains('dark'),
})

function apply(dark) {
  theme.dark = dark
  document.documentElement.classList.toggle('dark', dark)
}

export function toggleTheme() {
  apply(!theme.dark)
  try {
    localStorage.setItem(KEY, theme.dark ? 'dark' : 'light')
  } catch {
    // Private windows can block storage; the toggle still works until reload
  }
}

// Until they pick one, follow the device when it switches between light and dark
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
  if (!savedTheme()) apply(event.matches)
})
