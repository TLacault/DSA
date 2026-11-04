import type { Problem } from '../../../tools/course.ts'
import { isPassed, type Attempt, type Progress } from '../../../tools/progress.ts'

export type ProblemView = Omit<Problem, 'dir'> & {
  attempts: Attempt[]
  solved: boolean
  passed: boolean
  due?: string
  reference?: string // only once an attempt is recorded: the debrief, never a spoiler
}

export function problemView(p: Problem, progress: Progress, readReference: () => string): ProblemView {
  const { dir: _, ...rest } = p
  const attempts = progress.attempts.filter((a) => a.problem === p.id)
  return {
    ...rest,
    attempts,
    solved: attempts.some((a) => a.grade === 'clean' || a.grade === 'hinted'),
    passed: isPassed(progress, p.id),
    due: progress.reviews[String(p.id)]?.due,
    ...(attempts.length ? { reference: readReference() } : {}),
  }
}
