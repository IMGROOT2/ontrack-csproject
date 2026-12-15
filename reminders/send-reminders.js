// Sends reminders (SEND_REMINDERS, SC7). GitHub Actions runs this every hour.
import { cert, initializeApp } from 'firebase-admin/app'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'
import { getMessaging } from 'firebase-admin/messaging'
import { DEFAULT_REMINDER_DAYS, daysUntilDue, reminderMessage, remindersDue } from '../src/logic/reminders.js'

const APP_URL = process.env.APP_URL || 'https://ruhangupta.com/ontrack-csproject/'
const FALLBACK_TIME_ZONE = 'America/New_York'
const DEAD_TOKEN = new Set(['messaging/registration-token-not-registered', 'messaging/invalid-registration-token']) // device is gone

// Read the service account key from the secret
function readServiceAccount() {
  const secret = process.env.FIREBASE_SERVICE_ACCOUNT
  if (!secret) {
    // warning instead of an error so GitHub doesn't email every hour
    console.log('::warning::The FIREBASE_SERVICE_ACCOUNT secret is not set, so no reminders were sent.')
    process.exit(0)
  }
  try {
    return JSON.parse(secret)
  } catch {
    console.error('::error::FIREBASE_SERVICE_ACCOUNT is not valid JSON. Paste the whole key file into the secret.')
    process.exit(1)
  }
}

initializeApp({ credential: cert(readServiceAccount()) })
const db = getFirestore()
const messaging = getMessaging()
const now = new Date()

// Send one user's reminders to all their devices
async function sendForUser(user) {
  const { reminderDays = DEFAULT_REMINDER_DAYS, timeZone = FALLBACK_TIME_ZONE } = user.data()
  const tokensRef = user.ref.collection('tokens')
  let tokens = (await tokensRef.get()).docs.map((tokenDoc) => tokenDoc.id)
  if (tokens.length === 0) return 0

  let sent = 0
  const tasks = await user.ref.collection('tasks').where('completed', '==', false).get()
  for (const taskDoc of tasks.docs) {
    const data = taskDoc.data()
    const task = {
      ...data,
      dueDate: data.dueDate ? data.dueDate.toDate() : null,
      createdAt: data.createdAt ? data.createdAt.toDate() : new Date(0),
    }

    for (const n of remindersDue(task, reminderDays, timeZone, now)) {
      if (tokens.length === 0) break
      const result = await messaging.sendEachForMulticast({
        tokens,
        notification: { title: 'OnTrack', body: reminderMessage(task, daysUntilDue(task, timeZone, now)) },
        webpush: { fcmOptions: { link: APP_URL } },
      })

      // remove devices FCM says don't exist anymore
      const dead = tokens.filter((_, i) => DEAD_TOKEN.has(result.responses[i].error?.code))
      await Promise.all(dead.map((token) => tokensRef.doc(token).delete()))
      tokens = tokens.filter((token) => !dead.includes(token))

      // so the next run doesn't send it again
      if (result.successCount > 0) {
        await taskDoc.ref.update({ remindersSent: FieldValue.arrayUnion(n) })
        sent++
      }
    }
  }
  return sent
}

// One user failing doesn't stop the rest, but the run still shows as failed
const users = await db.collection('users').where('remindersOn', '==', true).get()
let sentCount = 0
let failedCount = 0

for (const user of users.docs) {
  try {
    sentCount += await sendForUser(user)
  } catch (err) {
    failedCount++
    console.error(`::error::Reminders failed for user ${user.id}: ${err.message}`)
  }
}

console.log(`Sent ${sentCount} reminder(s) for ${users.size} user(s) with reminders on, at ${now.toISOString()}.`)
if (failedCount > 0) process.exitCode = 1
