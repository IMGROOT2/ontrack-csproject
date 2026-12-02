import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays } from '../src/logic/dates.js'
import { priorityColor, priorityScore, updateQueue } from '../src/logic/priority.js'
import { TODAY, ymd } from './helpers.js'

// Priority tests: scores, colors and queue order (TC09, TC10)

// Afternoon, to check the time of day doesn't change the score
const NOW = new Date(2026, 11, 2, 15, 30)

function task(type, daysLeft, estimateMin, extra = {}) {
  return { type, dueDate: daysLeft === null ? null : addDays(TODAY, daysLeft), estimateMin, completed: false, ...extra }
}

test('the three tasks from the mockup get red, yellow and green', () => {
  const math = priorityScore(task('Homework', 1, 90), NOW) // Thu, Dec 3
  const english = priorityScore(task('Homework', 5, 120), NOW) // Mon, Dec 7
  const history = priorityScore(task('Test', 9, 120), NOW) // Fri, Dec 11
  assert.equal(math, 78)
  assert.equal(history, 32)
  assert.deepEqual([priorityColor(math), priorityColor(english), priorityColor(history)], ['red', 'yellow', 'green'])
})

test('no due date means no urgency', () => {
  assert.equal(priorityScore(task('Homework', null, 30), NOW), Math.round(0.15 * (30 / 180) * 100 + 0.15 * 50))
})

test('overdue tasks are capped at full urgency', () => {
  assert.equal(priorityScore(task('Test', -3, 180), NOW), 100)
})

test('TC09 queue order: highest score first, rest in order', () => {
  const tasks = [4, 0, 9, 2, 6].map((days) => task('Homework', days, 30, { id: `due+${days}` }))
  const queue = updateQueue(tasks, NOW)
  assert.deepEqual(queue.map((t) => t.id), ['due+0', 'due+2', 'due+4', 'due+6', 'due+9'])
  for (let i = 1; i < queue.length; i++) assert.ok(queue[i - 1].score >= queue[i].score)
})

test('ties keep the order the tasks were added', () => {
  const tasks = ['first', 'second', 'third'].map((id) => task('Quiz', 3, 45, { id }))
  assert.deepEqual(updateQueue(tasks, NOW).map((t) => t.id), ['first', 'second', 'third'])
})

test('completed tasks leave the queue', () => {
  const tasks = [task('Test', 1, 120, { id: 'done', completed: true }), task('Quiz', 2, 45, { id: 'open' })]
  assert.deepEqual(updateQueue(tasks, NOW).map((t) => t.id), ['open'])
})

test('queue items get a score and color', () => {
  const [item] = updateQueue([task('Homework', 1, 90)], NOW)
  assert.equal(item.score, 78)
  assert.equal(item.color, 'red')
  assert.equal(ymd(item.dueDate), '2026-12-03')
})

test('TC10 at the cutoff: 70 is red, 69 is yellow', () => {
  assert.equal(priorityColor(70), 'red')
  assert.equal(priorityColor(69), 'yellow')
  assert.equal(priorityColor(40), 'yellow')
  assert.equal(priorityColor(39), 'green')
})
