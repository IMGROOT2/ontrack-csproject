import { test } from 'node:test'
import assert from 'node:assert/strict'
import { estimateTime } from '../src/logic/estimator.js'

test('base time for each type', () => {
  assert.equal(estimateTime('math hw', 'Homework'), 30)
  assert.equal(estimateTime('chem quiz', 'Quiz'), 45)
  assert.equal(estimateTime('history test', 'Test'), 120)
  assert.equal(estimateTime('cs project', 'Project'), 180)
})

test('essay adds 90 and chapter adds 30', () => {
  assert.equal(estimateTime('english essay', 'Homework'), 120)
  assert.equal(estimateTime('read chapter 5', 'Homework'), 60)
})

test('problems 1-30 adds 2 minutes per problem', () => {
  assert.equal(estimateTime('math problems 1-30', 'Homework'), 90)
})

test('ranges that are not real are ignored', () => {
  assert.equal(estimateTime('math problems 30-1', 'Homework'), 30)
  assert.equal(estimateTime('math problems 5', 'Homework'), 30)
  assert.equal(estimateTime('math problems', 'Homework'), 30)
})

test('estimate is capped at 600 minutes', () => {
  assert.equal(estimateTime('project essay essay essay problems 1-200', 'Project'), 600)
})
