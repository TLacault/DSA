// Progress record and spaced-review rules. Shared by the dsa CLI and the web app.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

export type Grade = 'clean' | 'hinted' | 'peeked' | 'failed'
export type Attempt = { problem: number; date: string; grade: Grade; minutes: number; review: boolean }
export type ReviewState = { due: string; step: number } // step indexes INTERVALS
export type Progress = { version: 1; attempts: Attempt[]; reviews: Record<string, ReviewState> }

export const GRADES: Grade[] = ['clean', 'hinted', 'peeked', 'failed']
export const INTERVALS = [1, 3, 7, 21, 60]
export const isPassing = (g: Grade) => g === 'clean' || g === 'hinted'

export function loadProgress(path: string): Progress {
  if (!existsSync(path)) return { version: 1, attempts: [], reviews: {} }
  return JSON.parse(readFileSync(path, 'utf8'))
}

export function saveProgress(path: string, p: Progress): void {
  writeFileSync(path, JSON.stringify(p, null, 2) + '\n')
}

// Dates are local calendar days as YYYY-MM-DD; math runs in UTC so no DST shifts.
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

export function localToday(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function recordAttempt(p: Progress, a: Omit<Attempt, 'review'>): Progress {
  const key = String(a.problem)
  const cur = p.reviews[key]
  let next: ReviewState | undefined = cur
  let review = false
  // Only a problem already solved once can be reviewed: a pass after peeking or failing is a first solve.
  const solvedBefore = p.attempts.some((x) => x.problem === a.problem && isPassing(x.grade))
  if (!isPassing(a.grade)) next = { due: addDays(a.date, 1), step: 0 }
  else if (!cur || !solvedBefore) next = { due: addDays(a.date, INTERVALS[0]), step: 0 }
  else if (a.date >= cur.due) {
    review = true
    const step = Math.min(cur.step + 1, INTERVALS.length - 1)
    next = { due: addDays(a.date, INTERVALS[step]), step }
  }
  return {
    ...p,
    attempts: [...p.attempts, { ...a, review }],
    reviews: { ...p.reviews, [key]: next! },
  }
}

export function dueReviews(p: Progress, today: string): number[] {
  return Object.entries(p.reviews)
    .filter(([, r]) => r.due <= today)
    .sort(([, a], [, b]) => a.due.localeCompare(b.due))
    .map(([id]) => Number(id))
}

export function isPassed(p: Progress, problem: number): boolean {
  return p.attempts.some((a) => a.problem === problem && a.review && isPassing(a.grade))
}
