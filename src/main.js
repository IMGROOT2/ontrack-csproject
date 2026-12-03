import './assets/css/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './Router'

// Start the app
createApp(App).use(router).mount('#app')
