import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { loadProgress, saveProgress, recordAttempt, dueReviews, isPassed, addDays } from './progress.ts'

const empty = () => loadProgress(join(mkdtempSync(join(tmpdir(), 'dsa-')), 'progress.json'))
const solve = (p, problem, date, grade = 'clean') => recordAttempt(p, { problem, date, grade, minutes: 10 })

test('missing file loads as empty progress', () => {
  assert.deepEqual(empty(), { version: 1, attempts: [], reviews: {} })
})

test('save then load round-trips', () => {
  const path = join(mkdtempSync(join(tmpdir(), 'dsa-')), 'progress.json')
  const p = solve(empty(), 167, '2026-11-04')
  saveProgress(path, p)
  assert.deepEqual(loadProgress(path), p)
})

test('addDays crosses month and year boundaries', () => {
  assert.equal(addDays('2026-12-30', 3), '2027-01-02')
  assert.equal(addDays('2028-02-28', 1), '2028-02-29')
})

test('first clean solve is due the next day', () => {
  const p = solve(empty(), 167, '2026-11-04')
  assert.deepEqual(p.reviews['167'], { due: '2026-11-05', step: 0 })
  assert.equal(p.attempts[0].review, false)
})

test('passing a due review advances to the next interval', () => {
  let p = solve(empty(), 167, '2026-11-04')
  p = solve(p, 167, '2026-11-05', 'hinted')
  assert.equal(p.attempts[1].review, true)
  assert.deepEqual(p.reviews['167'], { due: '2026-11-08', step: 1 })
  assert.equal(isPassed(p, 167), true)
})

test('a second pass on the same day changes nothing and is not a review', () => {
  let p = solve(empty(), 167, '2026-11-04')
  p = solve(p, 167, '2026-11-04')
  assert.deepEqual(p.reviews['167'], { due: '2026-11-05', step: 0 })
  assert.equal(p.attempts[1].review, false)
  assert.equal(isPassed(p, 167), false)
})

test('step is capped at the last interval', () => {
  let p = solve(empty(), 1, '2026-01-01')
  for (let i = 0; i < 7; i++) p = solve(p, 1, p.reviews['1'].due)
  assert.equal(p.reviews['1'].step, 4)
  const last = p.attempts.at(-1).date
  assert.equal(p.reviews['1'].due, addDays(last, 60))
})

test('failed or peeked resets to tomorrow', () => {
  let p = solve(empty(), 167, '2026-11-04')
  p = solve(p, 167, '2026-11-05')
  p = solve(p, 167, '2026-11-08', 'failed')
  assert.deepEqual(p.reviews['167'], { due: '2026-11-09', step: 0 })
  p = solve(p, 167, '2026-11-09', 'peeked')
  assert.deepEqual(p.reviews['167'], { due: '2026-11-10', step: 0 })
})

test('dueReviews lists due problems, earliest first', () => {
  let p = solve(empty(), 1, '2026-11-03')
  p = solve(p, 2, '2026-11-01')
  p = solve(p, 3, '2026-11-04')
  assert.deepEqual(dueReviews(p, '2026-11-04'), [2, 1])
  assert.deepEqual(dueReviews(empty(), '2026-11-04'), [])
})

test('recordAttempt does not mutate its input', () => {
  const p = empty()
  solve(p, 167, '2026-11-04')
  assert.deepEqual(p, { version: 1, attempts: [], reviews: {} })
})

test('a pass after peeking is a first solve, not a review', () => {
  let p = solve(empty(), 167, '2026-11-04', 'peeked')
  p = solve(p, 167, '2026-11-05', 'clean')
  assert.equal(p.attempts[1].review, false)
  assert.deepEqual(p.reviews['167'], { due: '2026-11-06', step: 0 })
  assert.equal(isPassed(p, 167), false)
  p = solve(p, 167, '2026-11-06', 'clean')
  assert.equal(isPassed(p, 167), true)
})
