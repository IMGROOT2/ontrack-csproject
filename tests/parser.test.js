import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseTask } from '../src/logic/parser.js'
import { TODAY, ymd } from './helpers.js'

// Parser tests (TC03 to TC07)

function parse(text) {
  const { subject, type, dueDate } = parseTask(text, TODAY)
  return { subject, type, dueDate: ymd(dueDate) }
}

test('TC03 relative date: "math hw due tomorrow"', () => {
  assert.deepEqual(parse('math hw due tomorrow'), { subject: 'Math', type: 'Homework', dueDate: '2026-12-03' })
})

test('TC04 "next" weekday: "APUSH test next friday"', () => {
  assert.deepEqual(parse('APUSH test next friday'), { subject: 'History', type: 'Test', dueDate: '2026-12-11' })
})

test('TC05 date in next year: "CS project due 1/8"', () => {
  assert.deepEqual(parse('CS project due 1/8'), { subject: 'Computer Science', type: 'Project', dueDate: '2027-01-08' })
})

test('TC06 invalid date: "math hw due 13/45"', () => {
  assert.deepEqual(parse('math hw due 13/45'), { subject: 'Math', type: 'Homework', dueDate: null })
})

test('TC07 parser accuracy: at least 9 of 10 fully correct', () => {
  const samples = [
    ['chem quiz friday', { subject: 'Chemistry', type: 'Quiz', dueDate: '2026-12-04' }],
    ['english essay due monday', { subject: 'English', type: 'Homework', dueDate: '2026-12-07' }],
    ['span. hw thursday', { subject: 'Spanish', type: 'Homework', dueDate: '2026-12-03' }],
    ['bio test next tuesday', { subject: 'Biology', type: 'Test', dueDate: '2026-12-08' }],
    ['physics project due 12/18', { subject: 'Physics', type: 'Project', dueDate: '2026-12-18' }],
    ['calc problems 1-30 tomorrow', { subject: 'Math', type: 'Homework', dueDate: '2026-12-03' }],
    ['history quiz on wednesday', { subject: 'History', type: 'Quiz', dueDate: '2026-12-09' }],
    ['cs hw due 12/2', { subject: 'Computer Science', type: 'Homework', dueDate: '2026-12-02' }],
    ['French test 1/15', { subject: 'French', type: 'Test', dueDate: '2027-01-15' }],
    ['read chapter 5 for english by fri', { subject: 'English', type: 'Homework', dueDate: '2026-12-04' }],
  ]
  const wrong = samples.filter(([text, expected]) => JSON.stringify(parse(text)) !== JSON.stringify(expected))
  assert.ok(wrong.length <= 1, `Wrong: ${wrong.map(([text]) => `"${text}" -> ${JSON.stringify(parse(text))}`).join(', ')}`)
})

test('same weekday as today means next week, not today', () => {
  assert.equal(parse('math hw wednesday').dueDate, '2026-12-09')
})

test('no subject, type or date found', () => {
  assert.deepEqual(parse('clean my room'), { subject: 'Other', type: 'Homework', dueDate: null })
})

test('punctuation after a word still matches', () => {
  assert.deepEqual(parse('Math test, friday!'), { subject: 'Math', type: 'Test', dueDate: '2026-12-04' })
})

test('words that are built-in object names are not subjects', () => {
  assert.equal(parse('constructor toString hw').subject, 'Other')
})

test('Feb 30 is not a real date', () => {
  assert.equal(parse('math hw 2/30').dueDate, null)
})

test('month names: "math homework due dec 6"', () => {
  assert.deepEqual(parse('math homework due dec 6'), { subject: 'Math', type: 'Homework', dueDate: '2026-12-06' })
  assert.equal(parse('english hw due December 18th').dueDate, '2026-12-18')
  assert.equal(parse('cs project jan 8').dueDate, '2027-01-08')
})

test('a month word with no day number is not a date', () => {
  assert.equal(parse('i may do math hw').dueDate, null)
  assert.equal(parse('bio test dec 40').dueDate, null)
})

test('due today and tonight: "math hw due today"', () => {
  assert.deepEqual(parse('math hw due today'), { subject: 'Math', type: 'Homework', dueDate: '2026-12-02' })
  assert.deepEqual(parse('bio quiz tonight'), { subject: 'Biology', type: 'Quiz', dueDate: '2026-12-02' })
})

test('a date that just passed stays overdue: "math hw due 12/1"', () => {
  assert.deepEqual(parse('math hw due 12/1'), { subject: 'Math', type: 'Homework', dueDate: '2026-12-01' })
})
