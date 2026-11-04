// Course content: curriculum nodes + problems read from course/*/problems/*/problem.md.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { dueReviews, isPassed, isPassing, type Progress } from './progress.ts'

export type NodeDef = { id: string; title: string; prereqs: string[] }
export type Role = 'warmup' | 'core' | 'stretch' | 'extra'
export type Problem = {
  id: number; slug: string; title: string; url: string; difficulty: 'easy' | 'medium' | 'hard'
  role: Role; patterns: string[]; hints: string[]; node: string; dir: string
  complexity?: string; anim?: string
}
export type Course = { nodes: NodeDef[]; problems: Problem[] }
export type Step = { kind: 'review' | 'learn' | 'solve' | 'done'; problem?: Problem; node?: NodeDef }

const ROLE_ORDER: Role[] = ['warmup', 'core', 'stretch', 'extra']

export function frontmatter(md: string): { data: Record<string, any>; body: string } {
  const m = md.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  return m ? { data: parse(m[1]) ?? {}, body: m[2] } : { data: {}, body: md }
}

export function loadCourse(root: string): Course {
  const { nodes } = JSON.parse(readFileSync(join(root, 'curriculum.json'), 'utf8'))
  const problems: Problem[] = []
  for (const node of nodes as NodeDef[]) {
    const dir = join(root, node.id, 'problems')
    if (!existsSync(dir)) continue
    for (const slugDir of readdirSync(dir).sort()) {
      const file = join(dir, slugDir, 'problem.md')
      if (!existsSync(file)) continue
      const { data } = frontmatter(readFileSync(file, 'utf8'))
      problems.push({ patterns: [], hints: [], ...data, node: node.id, dir: join(dir, slugDir) } as Problem)
    }
  }
  return { nodes, problems }
}

export function findProblem(problems: Problem[], query: string): Problem | { suggestions: Problem[] } {
  const digits = query.match(/^0*(\d+)/)?.[1]
  const exact = digits && problems.find((p) => String(p.id) === digits)
  if (exact) return exact
  const q = query.toLowerCase()
  return { suggestions: problems.filter((p) => (digits ? String(p.id).startsWith(digits) : p.slug.includes(q))) }
}

const nodeProblems = (c: Course, node: string) =>
  c.problems.filter((p) => p.node === node).sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role))

export function isMastered(node: NodeDef, c: Course, p: Progress): boolean {
  const required = nodeProblems(c, node.id).filter((x) => x.role === 'core' || x.role === 'stretch')
  return required.length > 0 && required.every((x) => isPassed(p, x.id))
}

export function nodeStatus(node: NodeDef, c: Course, p: Progress): 'locked' | 'unlocked' | 'mastered' {
  if (isMastered(node, c, p)) return 'mastered'
  const byId = new Map(c.nodes.map((n) => [n.id, n]))
  return node.prereqs.every((id) => byId.has(id) && isMastered(byId.get(id)!, c, p)) ? 'unlocked' : 'locked'
}

const solved = (p: Progress, id: number) => p.attempts.some((a) => a.problem === id && isPassing(a.grade))

export function nextStep(c: Course, p: Progress, today: string): Step {
  const due = dueReviews(p, today).map((id) => c.problems.find((x) => x.id === id)).filter(Boolean) as Problem[]
  if (due.length) return { kind: 'review', problem: due[0], node: c.nodes.find((n) => n.id === due[0].node) }
  for (const node of c.nodes) {
    if (nodeStatus(node, c, p) !== 'unlocked') continue
    const probs = nodeProblems(c, node.id)
    if (!probs.some((x) => p.attempts.some((a) => a.problem === x.id))) return { kind: 'learn', node, problem: probs[0] }
    const todo = probs.find((x) => x.role !== 'extra' && !solved(p, x.id))
    if (todo) return { kind: 'solve', node, problem: todo }
  }
  return { kind: 'done' }
}
