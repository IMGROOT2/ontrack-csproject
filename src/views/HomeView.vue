<template>
  <div class="min-h-screen bg-white">
    <AppHeader>
      <!-- Dark mode (SC10) and Settings (SC7) aren't built yet -->
      <button
        type="button"
        :class="BUTTON"
        disabled
        title="Coming soon"
      >
        Dark mode
      </button>
      <button
        type="button"
        :class="BUTTON"
        disabled
        title="Coming soon"
      >
        Settings
      </button>
      <button
        type="button"
        :class="BUTTON"
        :disabled="signingOut"
        @click="handleSignOut"
      >
        Sign out
      </button>
    </AppHeader>

    <main class="mx-auto max-w-3xl px-4 py-5">
      <!-- Adding tasks (SC2) isn't built yet -->
      <form
        class="flex gap-2 sm:gap-3"
        @submit.prevent
      >
        <label
          for="new-task"
          class="sr-only"
        >New task</label>
        <input
          id="new-task"
          type="text"
          placeholder="Type a task..."
          disabled
          class="min-w-0 flex-1 border-black bg-white"
          :class="INPUT"
        >
        <button
          type="submit"
          disabled
          :class="MAIN_BUTTON"
        >
          Add
        </button>
      </form>

      <!-- Switching views (SC8) isn't built yet -->
      <div
        class="mt-5 flex gap-10"
        role="tablist"
      >
        <button
          v-for="tab in TABS"
          :key="tab"
          type="button"
          role="tab"
          :aria-selected="tab === 'Priority'"
          :disabled="tab !== 'Priority'"
          class="disabled:cursor-not-allowed"
          :class="tab === 'Priority' ? 'font-bold underline underline-offset-4' : 'text-gray-500'"
        >
          {{ tab }}
        </button>
      </div>

      <p class="mt-6 text-gray-600">
        Welcome, {{ firstName }}! Your tasks will show up here.
      </p>
    </main>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'
import { session, signOutUser } from '../session'
import { BUTTON, INPUT, MAIN_BUTTON } from '../styles'

const TABS = ['Priority', 'Week', 'Filter']

const router = useRouter()
const signingOut = ref(false)
const firstName = computed(() => session.profile?.displayName.split(' ')[0])

async function handleSignOut() {
  signingOut.value = true
  try {
    await signOutUser()
    await router.replace({ name: 'Login' })
  } finally {
    signingOut.value = false
  }
}
</script>
