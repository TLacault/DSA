import { loadProgress, localToday, recordAttempt, saveProgress } from '../../../tools/progress.ts'
import { isJsonRequest, parseAttempt } from '../utils/attempt'

export default defineEventHandler(async (event) => {
  if (!isJsonRequest(getHeader(event, 'content-type'))) throw createError({ statusCode: 415, statusMessage: 'Send JSON' })
  const parsed = parseAttempt(await readBody(event))
  if (typeof parsed === 'string') throw createError({ statusCode: 400, statusMessage: parsed })
  const { course } = snapshot()
  if (!course.problems.some((p) => p.id === parsed.problem)) throw createError({ statusCode: 404, statusMessage: `No problem ${parsed.problem}` })
  const next = recordAttempt(loadProgress(PROGRESS), { ...parsed, date: localToday() })
  saveProgress(PROGRESS, next)
  return { review: next.reviews[String(parsed.problem)] }
})
