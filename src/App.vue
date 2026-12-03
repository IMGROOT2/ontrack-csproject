<template>
  <p
    v-if="!ready"
    class="p-4 text-muted"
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

// Show "Loading..." until the router is ready
const ready = ref(false)
router.isReady().then(() => {
  ready.value = true
})

// Signed out in another tab
watch(() => session.user, (user) => {
  if (!user && route.meta.requiresAuth) router.replace({ name: 'Login' })
})
</script>
