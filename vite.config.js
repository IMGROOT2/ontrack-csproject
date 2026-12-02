import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

// Build setup: Vue, Tailwind and the GitHub Pages path the site is served from
export default defineConfig({
  base: '/ontrack-csproject/',
  plugins: [
    vue(),
    vueDevTools(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/messaging'],
        },
      },
    },
    // Firebase is split into its own cached file, and full Firestore (needed for onSnapshot) is ~650 kB
    chunkSizeWarningLimit: 800,
  },
})
