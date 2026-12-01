import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site at imgroot2.github.io/ontrack-csproject/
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
  optimizeDeps: {
  },
  build: {
    rollupOptions: {
      output: {
        // Firebase gets its own file, so browsers keep it cached when only the app code changes
        manualChunks: {
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/messaging'],
        },
      },
    },
    // Full Firestore is ~650 kB on its own, and onSnapshot (SC9) needs the full version
    chunkSizeWarningLimit: 800,
  },
})
