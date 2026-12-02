import { createRouter, createWebHistory } from 'vue-router'
import { loadSession, session } from './session'
import HomeView from './views/HomeView.vue'
import LoginView from './views/LoginView.vue'
import SettingsView from './views/SettingsView.vue'
import SetupView from './views/SetupView.vue'

// Routes: each screen and whether it needs a signed-in user and a finished profile
const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView,
    meta: { requiresAuth: true, requiresProfile: true },
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
  },
  {
    path: '/setup',
    name: 'Setup',
    component: SetupView,
    meta: { requiresAuth: true },
  },
  {
    path: '/settings',
    name: 'Settings',
    component: SettingsView,
    meta: { requiresAuth: true, requiresProfile: true },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// Route guard: signed out goes to login, signed in without a profile goes to setup (SC1)
router.beforeEach(async (to) => {
  try {
    await loadSession()
  } catch {
    session.loadFailed = true // signed in, but the profile couldn't load (offline or Firestore down)
    return to.name === 'Login' ? true : { name: 'Login' }
  }
  session.loadFailed = false

  const signedIn = Boolean(session.user)
  const hasProfile = Boolean(session.profile)

  if (to.meta.requiresAuth && !signedIn) return { name: 'Login' }
  if (to.name === 'Login' && signedIn) return { name: hasProfile ? 'Home' : 'Setup' }
  if (to.name === 'Setup' && hasProfile) return { name: 'Home' }
  if (to.meta.requiresProfile && !hasProfile) return { name: 'Setup' }
})

export default router
