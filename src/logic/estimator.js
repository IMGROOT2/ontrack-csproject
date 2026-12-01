// ESTIMATE_TIME from the Criterion C pseudocode (SC4)
import { splitWords } from './parser.js'

export const BASE_MINUTES = { Homework: 30, Quiz: 45, Test: 120, Project: 180 }
export const MAX_MINUTES = 600

export function estimateTime(text, type) {
  let minutes = BASE_MINUTES[type]
  const words = splitWords(text)

  for (let i = 0; i < words.length; i++) {
    if (words[i] === 'essay') minutes += 90
    if (words[i] === 'chapter') minutes += 30
    if (words[i] === 'problems' && i + 1 < words.length) {
      const [a, b] = words[i + 1].split('-').map(Number)
      // Skip anything that isn't a real range, like "problems 5" or "problems 30-1"
      if (Number.isInteger(a) && Number.isInteger(b) && b >= a) {
        minutes += 2 * (b - a + 1)
      }
    }
  }

  return Math.min(minutes, MAX_MINUTES)
}

// The check in SET_ESTIMATE: whole minutes from 1 to 600 (SC4, TC08)
export function isValidEstimate(value) {
  return Number.isInteger(value) && value >= 1 && value <= MAX_MINUTES
}

export const ESTIMATE_ERROR = 'Enter a time from 1 to 600 minutes'
