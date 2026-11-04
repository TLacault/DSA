import { test } from 'node:test'
import assert from 'node:assert/strict'
import { streak } from './stats.ts'
import type { Progress } from './progress.ts'

const on = (...dates: string[]): Progress => ({
  version: 1, reviews: {},
  attempts: dates.map((date) => ({ problem: 1, date, grade: 'clean', minutes: 5, review: false })),
})

test('streak is 0 with no attempts', () => assert.equal(streak(on(), '2026-11-04'), 0))
test('streak counts consecutive days ending today', () => assert.equal(streak(on('2026-11-02', '2026-11-03', '2026-11-04'), '2026-11-04'), 3))
test('streak still counts when the last day was yesterday', () => assert.equal(streak(on('2026-11-02', '2026-11-03'), '2026-11-04'), 2))
test('a gap breaks the streak', () => assert.equal(streak(on('2026-11-01', '2026-11-03', '2026-11-04'), '2026-11-04'), 2))
test('an old streak is 0', () => assert.equal(streak(on('2026-10-01', '2026-10-02'), '2026-11-04'), 0))
