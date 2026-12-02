import './assets/css/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './Router'

// App start: creates the Vue app with the router and shows it in index.html
createApp(App).use(router).mount('#app')
