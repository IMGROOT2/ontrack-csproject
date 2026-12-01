// PARSE_TASK from the Criterion C pseudocode (SC3)
import { addDays, daysInMonth, startOfDay, weekdayIndex } from './dates.js'

export const SUBJECTS = {
  math: 'Math',
  calc: 'Math',
  calculus: 'Math',
  algebra: 'Math',
  geometry: 'Math',
  stats: 'Math',
  english: 'English',
  lit: 'English',
  history: 'History',
  hist: 'History',
  apush: 'History',
  bio: 'Biology',
  biology: 'Biology',
  chem: 'Chemistry',
  chemistry: 'Chemistry',
  physics: 'Physics',
  spanish: 'Spanish',
  span: 'Spanish',
  french: 'French',
  cs: 'Computer Science',
  compsci: 'Computer Science',
}

export const TYPES = {
  hw: 'Homework',
  homework: 'Homework',
  quiz: 'Quiz',
  test: 'Test',
  exam: 'Test',
  project: 'Project',
}

// Full names from the pseudocode, plus common short forms.
// "sat" and "sun" are left out because "sat" usually means the SAT.
export const WEEKDAYS = {
  monday: 0,
  tuesday: 1,
  wednesday: 2,
  thursday: 3,
  friday: 4,
  saturday: 5,
  sunday: 6,
  mon: 0,
  tue: 1,
  tues: 1,
  wed: 2,
  thu: 3,
  thur: 3,
  thurs: 3,
  fri: 4,
}

// SPLIT(LOWERCASE(text), " "), also dropping punctuation so "friday," and "span." still match.
// "/" and "-" stay because dates (1/8) and problem ranges (1-30) need them.
export function splitWords(text) {
  return text
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(/[^a-z0-9/-]/g, ''))
    .filter((word) => word !== '')
}

// Object.hasOwn so words like "constructor" don't match built-in object properties
const isKey = (table, word) => Object.hasOwn(table, word)

export function parseTask(text, today) {
  const words = splitWords(text)
  const day = startOfDay(today)
  let subject = 'Other'
  let type = 'Homework'
  let dueDate = null

  for (let i = 0; i < words.length; i++) {
    const word = words[i]

    if (isKey(SUBJECTS, word)) subject = SUBJECTS[word]
    if (isKey(TYPES, word)) type = TYPES[word]
    if (word === 'tomorrow') dueDate = addDays(day, 1)

    if (isKey(WEEKDAYS, word)) {
      let daysAhead = (WEEKDAYS[word] - weekdayIndex(day) + 7) % 7
      if (daysAhead === 0) daysAhead = 7
      if (i > 0 && words[i - 1] === 'next') {
        daysAhead = 7 - weekdayIndex(day) + WEEKDAYS[word]
      }
      dueDate = addDays(day, daysAhead)
    }

    if (word.includes('/')) {
      const [monthText, dayText] = word.split('/')
      const month = Number(monthText)
      const date = Number(dayText)
      const valid = Number.isInteger(month) && Number.isInteger(date)
        && month >= 1 && month <= 12
        && date >= 1 && date <= daysInMonth(day.getFullYear(), month)
      if (valid) {
        dueDate = new Date(day.getFullYear(), month - 1, date)
        if (dueDate < day) {
          dueDate = new Date(day.getFullYear() + 1, month - 1, date)
        }
      }
    }
  }

  return { subject, type, dueDate }
}
