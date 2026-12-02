import { reactive } from 'vue'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { auth, db, googleProvider } from './firebase'
import { DEFAULT_REMINDER_DAYS } from './logic/reminders.js'
import { turnOffNotifications } from './notifications'

export const GRADES = [9, 10, 11, 12]

// Session state: the signed-in user and their users/{uid} profile, shared by every screen (SC1)
export const session = reactive({
  user: null,
  profile: null, // stays null until the setup screen is finished
  loadFailed: false,
})

let loadedUid = null
let userDocExists = false

function currentTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}

function isComplete(data) {
  return Boolean(data && data.displayName && data.grade && data.school)
}

function clearSession() {
  session.user = null
  session.profile = null
  loadedUid = null
  userDocExists = false
}

function requireUser() {
  if (!auth.currentUser) throw Object.assign(new Error('Not signed in'), { code: 'auth/not-signed-in' })
  return auth.currentUser
}

// Loading the session: waits for Firebase to restore the sign-in, then loads the profile once per user
export async function loadSession() {
  await auth.authStateReady()
  const user = auth.currentUser

  if (!user) {
    clearSession()
    return
  }
  if (loadedUid === user.uid) return

  const snap = await getDoc(doc(db, 'users', user.uid))
  const data = snap.data()
  userDocExists = snap.exists()
  session.profile = isComplete(data) ? data : null
  session.user = user
  loadedUid = user.uid

  // The reminder script sends at 4:00 PM in this time zone, so keep it current
  if (session.profile && data.timeZone !== currentTimeZone()) {
    session.profile.timeZone = currentTimeZone()
    updateDoc(doc(db, 'users', user.uid), { timeZone: currentTimeZone() }).catch(() => {})
  }
}

export function isSignedIn() {
  return Boolean(auth.currentUser)
}

// Sign in and out: Google pop-up sign-in, and sign-out that also stops this device's reminders (SC1)
export async function signInWithGoogle() {
  await signInWithPopup(auth, googleProvider)
  await loadSession()
}

export async function signOutUser() {
  if (auth.currentUser) await turnOffNotifications(auth.currentUser.uid).catch(() => {}) // must run while still signed in
  await signOut(auth)
  clearSession()
}

onAuthStateChanged(auth, (user) => {
  if (!user && session.user) clearSession() // signed out in another tab
})

// Saving: the profile from the setup screen, and the reminder settings (SC7)
export async function saveProfile({ displayName, grade, school }) {
  const user = requireUser()
  const profile = {
    uid: user.uid,
    email: user.email,
    displayName,
    grade,
    school,
    timeZone: currentTimeZone(),
  }
  const data = { ...profile }
  const firstSave = !userDocExists

  // The first save also sets the default reminder settings from the ERD
  if (firstSave) {
    data.remindersOn = true
    data.reminderDays = DEFAULT_REMINDER_DAYS
    data.createdAt = serverTimestamp()
  }

  await setDoc(doc(db, 'users', user.uid), data, { merge: true })
  userDocExists = true
  session.profile = {
    ...session.profile,
    ...profile,
    ...(firstSave && { remindersOn: true, reminderDays: DEFAULT_REMINDER_DAYS }),
  }
}

export async function saveReminderSettings({ remindersOn, reminderDays }) {
  const user = requireUser()
  const changes = { remindersOn, reminderDays, timeZone: currentTimeZone() }
  await updateDoc(doc(db, 'users', user.uid), changes)
  Object.assign(session.profile, changes)
}

// Error messages: plain explanations for Firebase error codes, with the code shown for anything unexpected
const MESSAGES = {
  'auth/not-signed-in': 'You were signed out. Sign in again and retry.',
  'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.',
  'auth/network-request-failed': "Couldn't reach Google. Check your internet connection and try again.",
  'auth/unauthorized-domain': "Sign-in isn't set up for this website yet. Add this domain to Firebase's authorized domains.",
  'auth/operation-not-allowed': "Google sign-in isn't turned on in Firebase yet.",
  'auth/user-disabled': 'This account has been turned off.',
  'auth/web-storage-unsupported': 'Your browser is blocking the cookies Google sign-in needs. Try a normal (not private) window, or allow third-party cookies for this site.',
  'auth/too-many-requests': 'Too many sign-in attempts. Wait a minute and try again.',
  'permission-denied': "OnTrack doesn't have permission to save that. Check the Firestore rules.",
  unavailable: "Couldn't reach the server. Check your internet connection and try again.",
  'messaging/permission-blocked': 'Notifications are blocked for this site. Allow them in your browser settings, then try again.',
  'messaging/unsupported-browser': "This browser can't show notifications.",
}

export function describeError(err) {
  return MESSAGES[err?.code] || `Something went wrong (${err?.code || err?.message || 'unknown error'}). Please try again.`
}

export function isCancelled(err) {
  return err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request' // closing the Google window isn't an error
}
