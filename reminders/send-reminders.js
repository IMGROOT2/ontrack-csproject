// SEND_REMINDERS from the Criterion C pseudocode (SC7).
// GitHub Actions runs this every hour (.github/workflows/reminders.yml), so reminders
// arrive through FCM even when OnTrack is closed. The timing rules are in
// src/logic/reminders.js, which the tests cover.
import { cert, initializeApp } from 'firebase-admin/app'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'
import { getMessaging } from 'firebase-admin/messaging'
import { DEFAULT_REMINDER_DAYS, reminderMessage, remindersDue } from '../src/logic/reminders.js'

const APP_URL = process.env.APP_URL || 'https://ruhangupta.com/ontrack-csproject/'
const FALLBACK_TIME_ZONE = 'America/New_York'
// FCM says these devices are gone (site data cleared, notifications turned off)
const DEAD_TOKEN = new Set(['messaging/registration-token-not-registered', 'messaging/invalid-registration-token'])

if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
  // A warning instead of a failure, so GitHub doesn't email an error every hour before it's set up
  console.log('::warning::The FIREBASE_SERVICE_ACCOUNT secret is not set, so no reminders were sent.')
  process.exit(0)
}

initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) })
const db = getFirestore()
const messaging = getMessaging()
const now = new Date()
let sentCount = 0

const users = await db.collection('users').where('remindersOn', '==', true).get()

for (const user of users.docs) {
  const { reminderDays = DEFAULT_REMINDER_DAYS, timeZone = FALLBACK_TIME_ZONE } = user.data()
  const tokensRef = user.ref.collection('tokens')
  let tokens = (await tokensRef.get()).docs.map((tokenDoc) => tokenDoc.id)
  if (tokens.length === 0) continue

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
        notification: { title: 'OnTrack', body: reminderMessage(task, n) },
        webpush: { fcmOptions: { link: APP_URL } },
      })

      const dead = tokens.filter((_, i) => DEAD_TOKEN.has(result.responses[i].error?.code))
      await Promise.all(dead.map((token) => tokensRef.doc(token).delete()))
      tokens = tokens.filter((token) => !dead.includes(token))

      // ADD n TO task.remindersSent, so the next hourly run doesn't send it again
      if (result.successCount > 0) {
        await taskDoc.ref.update({ remindersSent: FieldValue.arrayUnion(n) })
        sentCount++
      }
    }
  }
}

console.log(`Sent ${sentCount} reminder(s) for ${users.size} user(s) with reminders on, at ${now.toISOString()}.`)
