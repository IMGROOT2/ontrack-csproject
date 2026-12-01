// PRIORITY_SCORE, PRIORITY_COLOR and UPDATE_QUEUE from the Criterion C pseudocode (SC5, SC6)
import { daysBetween } from './dates.js'

export const TYPE_WEIGHT = { Test: 100, Project: 80, Quiz: 70, Homework: 50 }

export function priorityScore(task, now) {
  let urgency = 0
  if (task.dueDate) {
    const daysLeft = daysBetween(now, task.dueDate)
    urgency = 100 - 10 * daysLeft
    if (urgency < 0) urgency = 0
    if (urgency > 100) urgency = 100
  }
  let effort = (task.estimateMin / 180) * 100
  if (effort > 100) effort = 100
  return Math.round(0.7 * urgency + 0.15 * effort + 0.15 * TYPE_WEIGHT[task.type])
}

export function priorityColor(score) {
  if (score >= 70) return 'red'
  if (score >= 40) return 'yellow'
  return 'green'
}

// Insertion into a sorted list: highest score first, and a task that ties
// goes after the ones already in the queue
export function updateQueue(tasks, now) {
  const queue = []
  for (const task of tasks) {
    if (!task.completed) {
      const score = priorityScore(task, now)
      const item = { ...task, score, color: priorityColor(score) }
      let i = 0
      while (i < queue.length && queue[i].score >= item.score) {
        i = i + 1
      }
      queue.splice(i, 0, item)
    }
  }
  return queue
}
