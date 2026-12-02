<template>
  <div class="min-h-screen">
    <AppHeader />

    <main class="mx-auto max-w-3xl px-4 py-10">
      <!-- Sign in: one Google button, with a message under it if sign-in fails (SC1) -->
      <h1 class="text-xl font-bold">
        Sign in
      </h1>
      <p class="mt-2 text-muted">
        Sign into Google to see your homework and tests.
      </p>

      <button
        type="button"
        class="mt-6"
        :class="MAIN_BUTTON"
        :disabled="signingIn"
        @click="handleSignIn"
      >
        {{ signingIn ? 'Signing in...' : 'Sign in with Google' }}
      </button>

      <p
        v-if="error"
        role="alert"
        class="mt-4 text-danger"
      >
        {{ error }}
      </p>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'
import { describeError, isCancelled, session, signInWithGoogle } from '../session'
import { MAIN_BUTTON } from '../styles'

// Signing in: opens Google, then goes to setup or home. Closing the Google window isn't shown as an error.
const router = useRouter()
const signingIn = ref(false)
const error = ref(session.loadFailed ? "Couldn't load your account. Check your connection and sign in again." : '') // set by the route guard

async function handleSignIn() {
  error.value = ''
  signingIn.value = true
  try {
    await signInWithGoogle()
    await router.replace({ name: session.profile ? 'Home' : 'Setup' })
  } catch (err) {
    console.error('Sign-in failed:', err)
    if (!isCancelled(err)) error.value = describeError(err)
  } finally {
    signingIn.value = false
  }
}
</script>
