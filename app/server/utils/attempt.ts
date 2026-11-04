import { GRADES, type Grade } from '../../../tools/progress.ts'

export type AttemptInput = { problem: number; grade: Grade; minutes: number }

// Returns the attempt, or an error message for a 400.
export function parseAttempt(body: unknown): AttemptInput | string {
  const b = (body ?? {}) as Record<string, unknown>
  if (!Number.isInteger(b.problem)) return 'problem must be a LeetCode id'
  if (!GRADES.includes(b.grade as Grade)) return `grade must be one of ${GRADES.join(', ')}`
  const minutes = b.minutes ?? 0
  if (typeof minutes !== 'number' || minutes < 0 || !Number.isFinite(minutes)) return 'minutes must be a number ≥ 0'
  return { problem: b.problem as number, grade: b.grade as Grade, minutes: Math.round(minutes) }
}

// A cross-site page can only send text/plain or form bodies without a CORS preflight:
// requiring JSON keeps other sites from writing to progress.json while the app runs.
export const isJsonRequest = (contentType: string | undefined) => /^application\/json\b/i.test(contentType ?? '')
