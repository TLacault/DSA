import { describe, expect, test } from 'vitest'
import { resolveInside } from '../server/utils/paths'
import { isJsonRequest, parseAttempt } from '../server/utils/attempt'
import { problemView } from '../server/utils/view'
import { labelsOf } from '../app/utils/labels'
import type { Problem } from '../../tools/course.ts'
import type { Progress } from '../../tools/progress.ts'

describe('resolveInside', () => {
  test('keeps paths inside the root', () => {
    expect(resolveInside('/repo/course', '02-two-pointers/anim/concept.html')).toBe('/repo/course/02-two-pointers/anim/concept.html')
  })
  test('rejects traversal out of the root', () => {
    expect(resolveInside('/repo/course', '../package.json')).toBeNull()
    expect(resolveInside('/repo/course', '02/../../progress.json')).toBeNull()
    expect(resolveInside('/repo/course', '/etc/passwd')).toBeNull()
  })
})

describe('parseAttempt', () => {
  test('accepts a valid attempt', () => {
    expect(parseAttempt({ problem: 167, grade: 'hinted', minutes: 18 })).toEqual({ problem: 167, grade: 'hinted', minutes: 18 })
  })
  test('rejects an unknown grade', () => {
    expect(parseAttempt({ problem: 167, grade: 'great', minutes: 1 })).toMatch(/grade/)
  })
  test('rejects a missing problem and negative minutes', () => {
    expect(parseAttempt({ grade: 'clean' })).toMatch(/problem/)
    expect(parseAttempt({ problem: 1, grade: 'clean', minutes: -3 })).toMatch(/minutes/)
  })
})

describe('problemView', () => {
  const p = { id: 167, slug: 'two-sum-ii', title: 'T', url: 'u', difficulty: 'medium', role: 'core', patterns: [], hints: ['a', 'b', 'c'], node: '02', dir: '/x' } as Problem
  const empty: Progress = { version: 1, attempts: [], reviews: {} }
  test('hides the reference until an attempt exists', () => {
    expect(problemView(p, empty, () => 'REF').reference).toBeUndefined()
  })
  test('shows the reference after any attempt', () => {
    const done: Progress = { ...empty, attempts: [{ problem: 167, date: '2026-11-04', grade: 'failed', minutes: 3, review: false }] }
    const v = problemView(p, done, () => 'REF')
    expect(v.reference).toBe('REF')
    expect(v.attempts).toHaveLength(1)
  })
})

describe('labelsOf', () => {
  test('returns step labels in time order', () => {
    const tl = { labels: { 'step-2': 5, intro: 0, 'step-1': 1.9, 'step-10': 30 } }
    expect(labelsOf(tl).map((l) => l.n)).toEqual([1, 2, 10])
  })
  test('is empty when there are no step labels', () => {
    expect(labelsOf({ labels: {} })).toEqual([])
  })
})

describe('isJsonRequest', () => {
  test('accepts application/json, with or without charset', () => {
    expect(isJsonRequest('application/json')).toBe(true)
    expect(isJsonRequest('application/json; charset=utf-8')).toBe(true)
  })
  test('rejects the simple content types a cross-site form can send', () => {
    expect(isJsonRequest('text/plain')).toBe(false)
    expect(isJsonRequest('application/x-www-form-urlencoded')).toBe(false)
    expect(isJsonRequest(undefined)).toBe(false)
  })
})
