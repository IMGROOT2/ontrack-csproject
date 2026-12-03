import { Timestamp, collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore'
import { db } from './firebase'
import { estimateTime } from './logic/estimator.js'
import { parseTask } from './logic/parser.js'

// Firestore paths: users/{uid}/tasks/{taskId}
function tasksRef(uid) {
  return collection(db, 'users', uid, 'tasks')
}

function taskRef(uid, taskId) {
  return doc(tasksRef(uid), taskId)
}

// Add a task: parse it, estimate the time, save it (SC2, SC3, SC4)
export function addTask(uid, text, today = new Date()) {
  const { subject, type, dueDate } = parseTask(text, today)
  const ref = doc(tasksRef(uid))
  return setDoc(ref, {
    taskId: ref.id,
    uid,
    text,
    subject,
    type,
    dueDate: dueDate ? Timestamp.fromDate(dueDate) : null,
    estimateMin: estimateTime(text, type),
    completed: false,
    remindersSent: [],
    createdAt: serverTimestamp(),
  })
}

// Done, delete, estimate and edit (SC4, SC9)
export function completeTask(uid, taskId) {
  return updateDoc(taskRef(uid, taskId), { completed: true })
}

export function deleteTask(uid, taskId) {
  return deleteDoc(taskRef(uid, taskId))
}

export function setEstimate(uid, taskId, minutes) {
  return updateDoc(taskRef(uid, taskId), { estimateMin: minutes })
}

export function editTask(uid, task, { text, subject, type, dueDate, estimateMin }) {
  const changes = {
    text,
    subject,
    type,
    estimateMin,
    dueDate: dueDate ? Timestamp.fromDate(dueDate) : null,
  }
  // new due date or type means the reminders start over
  const sameDue = (task.dueDate ? task.dueDate.getTime() : null) === (dueDate ? dueDate.getTime() : null)
  if (!sameDue || type !== task.type) changes.remindersSent = []
  return updateDoc(taskRef(uid, task.id), changes)
}

// Live task list: runs again whenever a task changes on any device (SC9)
export function watchTasks(uid, onChange, onError) {
  const unfinished = query(tasksRef(uid), where('completed', '==', false))
  return onSnapshot(unfinished, (snapshot) => {
    const tasks = snapshot.docs.map((snap) => {
      const data = snap.data({ serverTimestamps: 'estimate' }) // new tasks don't have a server time yet
      return {
        ...data,
        id: snap.id,
        dueDate: data.dueDate ? data.dueDate.toDate() : null,
        createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
      }
    })
    // oldest first so ties stay in the order they were added
    tasks.sort((a, b) => a.createdAt - b.createdAt)
    onChange(tasks)
  }, onError)
}
