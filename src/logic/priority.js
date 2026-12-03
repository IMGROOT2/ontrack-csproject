import { daysBetween } from './dates.js'

export const TYPE_WEIGHT = { Test: 100, Project: 80, Quiz: 70, Homework: 50 }

// Priority score from 0 to 100 (PRIORITY_SCORE, SC5)
export function priorityScore(task, now) {
  // urgency: 100 if due today, minus 10 per day left, 0 if no due date
  let urgency = 0
  if (task.dueDate) {
    const daysLeft = daysBetween(now, task.dueDate)
    urgency = 100 - 10 * daysLeft
    if (urgency < 0) urgency = 0
    if (urgency > 100) urgency = 100
  }

  // 3 hours or more is full effort
  let effort = ((task.estimateMin || 0) / 180) * 100
  if (effort > 100) effort = 100

  const weight = TYPE_WEIGHT[task.type] ?? TYPE_WEIGHT.Homework
  return Math.round(0.7 * urgency + 0.15 * effort + 0.15 * weight)
}

// Priority color: red 70+, yellow 40+, otherwise green (PRIORITY_COLOR, SC6)
export function priorityColor(score) {
  if (score >= 70) return 'red'
  if (score >= 40) return 'yellow'
  return 'green'
}

// Priority queue, highest score first (UPDATE_QUEUE, SC5)
export function updateQueue(tasks, now) {
  const queue = []
  for (const task of tasks) {
    if (!task.completed) {
      const score = priorityScore(task, now)
      const item = { ...task, score, color: priorityColor(score) }
      // skip past tasks with an equal or higher score so ties keep their order
      let i = 0
      while (i < queue.length && queue[i].score >= item.score) {
        i = i + 1
      }
      queue.splice(i, 0, item)
    }
  }
  return queue
}
