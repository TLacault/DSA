import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { loadCourse, findProblem, nodeStatus, nextStep, type Course, type Problem } from './course.ts'
import { recordAttempt, type Progress } from './progress.ts'

const ROOT = fileURLToPath(new URL('../course', import.meta.url))
const empty = (): Progress => ({ version: 1, attempts: [], reviews: {} })
const solve = (p: Progress, problem: number, date: string) => recordAttempt(p, { problem, date, grade: 'clean', minutes: 10 })

const prob = (id: number, node: string, role: Problem['role']): Problem => ({
  id, slug: `p${id}`, title: `P${id}`, url: '', difficulty: 'easy', role, patterns: [], hints: [], node, dir: '',
})
const fixture: Course = {
  nodes: [
    { id: 'A', title: 'A', prereqs: [] },
    { id: 'B', title: 'B', prereqs: ['A'] },
  ],
  problems: [prob(1, 'A', 'core'), prob(2, 'A', 'stretch'), prob(3, 'B', 'warmup'), prob(4, 'B', 'core')],
}

test('loads the real curriculum and problem 167', () => {
  const c = loadCourse(ROOT)
  assert.equal(c.nodes.length, 19)
  assert.deepEqual(c.nodes.find((n) => n.id === '02-two-pointers')?.prereqs, ['01-arrays-hashing'])
  const p = c.problems.find((p) => p.id === 167)!
  assert.equal(p.node, '02-two-pointers')
  assert.equal(p.role, 'core')
  assert.equal(p.hints.length, 3)
  assert.ok(p.dir.endsWith('167-two-sum-ii'))
})

test('findProblem accepts loose ids', () => {
  const { problems } = loadCourse(ROOT)
  for (const q of ['167', '0167', '167-two-sum-ii']) assert.equal((findProblem(problems, q) as Problem).id, 167)
})

test('findProblem suggests close matches for unknown ids', () => {
  const { problems } = loadCourse(ROOT)
  const r = findProblem(problems, '16') as { suggestions: Problem[] }
  assert.ok(r.suggestions.length > 0)
  assert.ok(r.suggestions.every((p) => String(p.id).startsWith('16')))
  assert.ok(r.suggestions.some((p) => p.id === 167))
  assert.deepEqual((findProblem(problems, '99999') as { suggestions: Problem[] }).suggestions, [])
})

test('node status follows prereqs and passed reviews', () => {
  const [A, B] = fixture.nodes
  let p = empty()
  assert.equal(nodeStatus(A, fixture, p), 'unlocked')
  assert.equal(nodeStatus(B, fixture, p), 'locked')
  p = solve(solve(p, 1, '2026-11-01'), 2, '2026-11-01')
  assert.equal(nodeStatus(B, fixture, p), 'locked') // solved once, reviews not passed yet
  p = solve(solve(p, 1, '2026-11-02'), 2, '2026-11-02')
  assert.equal(nodeStatus(A, fixture, p), 'mastered')
  assert.equal(nodeStatus(B, fixture, p), 'unlocked')
})

test('a node without core/stretch problems is never mastered', () => {
  const c: Course = { nodes: [{ id: 'X', title: 'X', prereqs: [] }], problems: [] }
  assert.equal(nodeStatus(c.nodes[0], c, empty()), 'unlocked')
})

test('nextStep: learn first, then solve in role order, reviews before new work', () => {
  let p = empty()
  assert.deepEqual(pick(nextStep(fixture, p, '2026-11-01')), ['learn', 'A', 1])
  p = solve(p, 1, '2026-11-01')
  assert.deepEqual(pick(nextStep(fixture, p, '2026-11-01')), ['solve', 'A', 2])
  assert.deepEqual(pick(nextStep(fixture, p, '2026-11-02')), ['review', 'A', 1])
})

test('nextStep is done when everything is mastered', () => {
  const c: Course = { nodes: [fixture.nodes[0]], problems: fixture.problems.slice(0, 2) }
  let p = solve(solve(empty(), 1, '2026-11-01'), 2, '2026-11-01')
  p = solve(solve(p, 1, '2026-11-02'), 2, '2026-11-02')
  assert.equal(nextStep(c, p, '2026-11-03').kind, 'done')
})

const pick = (s: ReturnType<typeof nextStep>) => [s.kind, s.node?.id, s.problem?.id]
