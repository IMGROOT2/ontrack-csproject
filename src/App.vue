<template>
  <p
    v-if="!ready"
    class="p-4 text-gray-600"
    role="status"
  >
    Loading...
  </p>
  <RouterView v-else />
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { session } from './session'

const router = useRouter()
const route = useRoute()

// Show "Loading..." while Firebase restores the sign-in on first load
const ready = ref(false)
router.isReady().then(() => {
  ready.value = true
})

// If the user signs out in another tab, send this tab back to the login screen
watch(() => session.user, (user) => {
  if (!user && route.meta.requiresAuth) router.replace({ name: 'Login' })
})
</script>
