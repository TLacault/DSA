// Small read-only stats over progress, shared by the app.
import { addDays, type Progress } from './progress.ts'

// Consecutive days with at least one attempt, ending today or yesterday (today isn't over yet).
export function streak(p: Progress, today: string): number {
  const days = new Set(p.attempts.map((a) => a.date))
  let day = days.has(today) ? today : addDays(today, -1)
  let n = 0
  while (days.has(day)) { n++; day = addDays(day, -1) }
  return n
}
