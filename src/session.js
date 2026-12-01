import { reactive } from 'vue'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, googleProvider } from './firebase'

export const GRADES = [9, 10, 11, 12]

const DEFAULT_REMINDER_DAYS = {
  Homework: [1],
  Quiz: [3, 1],
  Test: [3, 1],
  Project: [3, 1],
}

// The signed-in user and their profile from users/{uid}.
// profile stays null until they finish the setup screen.
export const session = reactive({
  user: null,
  profile: null,
  loadFailed: false,
})

let loadedUid = null
let userDocExists = false

function isComplete(data) {
  return Boolean(data && data.displayName && data.grade && data.school)
}

function clearSession() {
  session.user = null
  session.profile = null
  loadedUid = null
  userDocExists = false
}

// Waits for Firebase to restore the sign-in, then loads the profile once per user.
// The router calls this before every page change.
export async function loadSession() {
  await auth.authStateReady()
  const user = auth.currentUser

  if (!user) {
    clearSession()
    return
  }
  if (loadedUid === user.uid) return

  const snap = await getDoc(doc(db, 'users', user.uid))
  userDocExists = snap.exists()
  session.profile = isComplete(snap.data()) ? snap.data() : null
  session.user = user
  loadedUid = user.uid
}

export async function signInWithGoogle() {
  await signInWithPopup(auth, googleProvider)
  await loadSession()
}

export async function signOutUser() {
  await signOut(auth)
  clearSession()
}

export async function saveProfile({ displayName, grade, school }) {
  const user = auth.currentUser
  const profile = {
    uid: user.uid,
    email: user.email,
    displayName,
    grade,
    school,
  }
  const data = { ...profile }

  // First save: also set up the default reminder settings from the ERD
  if (!userDocExists) {
    data.remindersOn = true
    data.reminderDays = DEFAULT_REMINDER_DAYS
    data.createdAt = serverTimestamp()
  }

  await setDoc(doc(db, 'users', user.uid), data, { merge: true })
  userDocExists = true
  session.profile = profile
}

// If the user signs out in another tab, clear this tab's session too
onAuthStateChanged(auth, (user) => {
  if (!user && session.user) clearSession()
})

const MESSAGES = {
  'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.',
  'auth/network-request-failed': "Couldn't reach Google. Check your internet connection and try again.",
  'auth/unauthorized-domain': "Sign-in isn't set up for this website yet. Add this domain to Firebase's authorized domains.",
  'auth/operation-not-allowed': "Google sign-in isn't turned on in Firebase yet.",
  'auth/user-disabled': 'This account has been turned off.',
  'auth/web-storage-unsupported': 'Your browser is blocking the cookies Google sign-in needs. Try a normal (not private) window, or allow third-party cookies for this site.',
  'auth/too-many-requests': 'Too many sign-in attempts. Wait a minute and try again.',
  'permission-denied': "OnTrack doesn't have permission to save that. Check the Firestore rules.",
  unavailable: "Couldn't reach the server. Check your internet connection and try again.",
}

export function describeError(err) {
  // Show the error code for anything unexpected, so the cause can be looked up
  return MESSAGES[err?.code] || `Something went wrong (${err?.code || err?.message || 'unknown error'}). Please try again.`
}

// Closing the Google window isn't an error worth showing
export function isCancelled(err) {
  return err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request'
}
