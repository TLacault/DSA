import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { frontmatter, loadCourse, nextStep, nodeStatus, type NodeDef } from '../../../tools/course.ts'
export { frontmatter, nodeStatus }
import { addDays, dueReviews, loadProgress, localToday } from '../../../tools/progress.ts'
import { streak } from '../../../tools/stats.ts'
import { COURSE, PROGRESS } from './paths'
import { problemView } from './view'

export const read = (path: string) => (existsSync(path) ? readFileSync(path, 'utf8') : '')

export function snapshot() {
  const course = loadCourse(COURSE)
  const progress = loadProgress(PROGRESS)
  return { course, progress, today: localToday() }
}

export function lessonMeta(node: NodeDef) {
  return frontmatter(read(join(COURSE, node.id, 'lesson.md')))
}

export function anims(nodeId: string): string[] {
  const dir = join(COURSE, nodeId, 'anim')
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, '')) : []
}

export function overview() {
  const { course, progress, today } = snapshot()
  const views = course.problems.map((p) => problemView(p, progress, () => ''))
  const nodes = course.nodes.map((n) => {
    const { data } = lessonMeta(n)
    const problems = views.filter((p) => p.node === n.id).map(({ reference: _, ...p }) => p)
    return { ...n, status: nodeStatus(n, course, progress), summary: (data.summary as string) ?? '', hasLesson: !!data.title, problems }
  })
  const step = nextStep(course, progress, today)
  const due = dueReviews(progress, today).map((id) => views.find((p) => p.id === id)).filter(Boolean)
  const week = addDays(today, 7)
  const upcoming = views.filter((p) => p.due && p.due > today && p.due <= week).sort((a, b) => a.due!.localeCompare(b.due!))
  return {
    today,
    nodes,
    upcoming: upcoming.map(({ reference: _, ...p }) => p),
    next: { kind: step.kind, node: step.node?.id, problem: step.problem?.id },
    due,
    stats: { streak: streak(progress, today), attempts: progress.attempts },
  }
}
