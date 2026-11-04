import { loadProgress, localToday, recordAttempt, saveProgress } from '../../../tools/progress.ts'
import { parseAttempt } from '../utils/attempt'

export default defineEventHandler(async (event) => {
  const parsed = parseAttempt(await readBody(event))
  if (typeof parsed === 'string') throw createError({ statusCode: 400, statusMessage: parsed })
  const { course } = snapshot()
  if (!course.problems.some((p) => p.id === parsed.problem)) throw createError({ statusCode: 404, statusMessage: `No problem ${parsed.problem}` })
  const next = recordAttempt(loadProgress(PROGRESS), { ...parsed, date: localToday() })
  saveProgress(PROGRESS, next)
  return { review: next.reviews[String(parsed.problem)] }
})
