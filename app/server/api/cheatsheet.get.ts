import { join } from 'node:path'
import { md } from '../utils/render'

export default defineEventHandler(async () => {
  const { course } = snapshot()
  const cards = await Promise.all(course.nodes.map(async (n) => {
    const src = read(join(COURSE, n.id, 'cheatsheet.md'))
    return src ? { id: n.id, title: n.title, html: await md(src), text: src } : null
  }))
  return cards.filter(Boolean)
})
