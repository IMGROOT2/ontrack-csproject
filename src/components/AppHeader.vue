<template>
  <!-- Header: app name, dark mode toggle, and Settings and Sign out when signed in (SC1, SC10) -->
  <header class="border-b border-line">
    <div class="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
      <RouterLink
        to="/"
        class="text-xl font-bold sm:text-2xl"
      >
        OnTrack
      </RouterLink>
      <div class="flex gap-1.5 sm:gap-2">
        <button
          type="button"
          :class="BUTTON"
          :aria-pressed="theme.dark"
          @click="toggleTheme"
        >
          {{ theme.dark ? 'Light mode' : 'Dark mode' }}
        </button>
        <RouterLink
          v-if="showSettings"
          :to="{ name: 'Settings' }"
          :class="LINK_BUTTON"
          exact-active-class="bg-fill"
        >
          Settings
        </RouterLink>
        <button
          v-if="showSignOut"
          type="button"
          :class="BUTTON"
          :disabled="signingOut"
          @click="handleSignOut"
        >
          Sign out
        </button>
      </div>
    </div>
    <p
      v-if="error"
      role="alert"
      class="mx-auto max-w-3xl px-4 pb-3 text-sm text-danger"
    >
      {{ error }}
    </p>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { describeError, signOutUser } from '../session'
import { BUTTON, LINK_BUTTON } from '../styles'
import { theme, toggleTheme } from '../theme'

defineProps({
  showSettings: { type: Boolean, default: false },
  showSignOut: { type: Boolean, default: false },
})

const router = useRouter()
const signingOut = ref(false)
const error = ref('')

// Sign out: signs out, then goes back to the login screen
async function handleSignOut() {
  signingOut.value = true
  error.value = ''
  try {
    await signOutUser()
    await router.replace({ name: 'Login' })
  } catch (err) {
    error.value = describeError(err)
  } finally {
    signingOut.value = false
  }
}
</script>
