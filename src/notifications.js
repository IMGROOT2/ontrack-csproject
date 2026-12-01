import { deleteToken, getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging'
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { app, db } from './firebase'

// Push notifications on this device for reminders (SC7). FCM gives each browser a token,
// which is saved as a DEVICE_TOKEN (users/{uid}/tokens/{token}) so the reminder script
// knows where to send.
const BASE = import.meta.env.BASE_URL
const tokenKey = (uid) => `ontrack-fcm-token:${uid}`

function savedToken(uid) {
  try {
    return localStorage.getItem(tokenKey(uid))
  } catch {
    return null
  }
}

function rememberToken(uid, token) {
  try {
    if (token) localStorage.setItem(tokenKey(uid), token)
    else localStorage.removeItem(tokenKey(uid))
  } catch {
    // Private windows can block storage
  }
}

function tokenRef(uid, token) {
  return doc(db, 'users', uid, 'tokens', token)
}

async function saveToken(uid, token) {
  await setDoc(tokenRef(uid, token), { token, uid, updatedAt: serverTimestamp() })
  rememberToken(uid, token)
}

async function currentToken() {
  const registration = await navigator.serviceWorker.register(`${BASE}firebase-messaging-sw.js`, { scope: BASE })
  return getToken(getMessaging(app), { serviceWorkerRegistration: registration })
}

// 'unsupported', 'blocked', 'on' or 'off'
export async function notificationStatus(uid) {
  if (!(await isSupported())) return 'unsupported'
  if (Notification.permission === 'denied') return 'blocked'
  if (Notification.permission === 'granted' && savedToken(uid)) return 'on'
  return 'off'
}

export async function turnOnNotifications(uid) {
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return notificationStatus(uid)
  await saveToken(uid, await currentToken())
  return 'on'
}

// Also used when signing out, so the next person on this device doesn't get your reminders
export async function turnOffNotifications(uid) {
  const token = savedToken(uid)
  if (!token) return 'off'
  rememberToken(uid, null)
  await deleteDoc(tokenRef(uid, token))
  await deleteToken(getMessaging(app)).catch(() => {})
  return 'off'
}

let showingForeground = false

// Runs when the task screen opens: FCM tokens can change, so save the current one
export async function syncNotifications(uid) {
  if ((await notificationStatus(uid)) !== 'on') return
  const old = savedToken(uid)
  const token = await currentToken()
  if (old && old !== token) await deleteDoc(tokenRef(uid, old)).catch(() => {})
  await saveToken(uid, token)

  if (!showingForeground) {
    showingForeground = true
    // While OnTrack is open in front, FCM hands reminders to the page instead of showing them
    onMessage(getMessaging(app), async ({ notification }) => {
      const registration = await navigator.serviceWorker.ready
      registration.showNotification(notification?.title || 'OnTrack', {
        body: notification?.body,
        icon: `${BASE}icon-192.png`,
      })
    })
  }
}
