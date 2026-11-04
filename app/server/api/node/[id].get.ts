import { join } from 'node:path'
import { cpp, md } from '../../utils/render'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const { course, progress } = snapshot()
  const node = course.nodes.find((n) => n.id === id)
  if (!node) throw createError({ statusCode: 404, statusMessage: `No node ${id}` })
  const dir = join(COURSE, node.id)
  const { data, body } = lessonMeta(node)
  const problems = await Promise.all(
    course.problems.filter((p) => p.node === node.id).map(async (p) => {
      const v = problemView(p, progress, () => read(join(p.dir, 'reference.cpp')))
      const { body: summary } = frontmatter(read(join(p.dir, 'problem.md')))
      return { ...v, summary: summary.trim(), reference: v.reference ? await cpp(v.reference) : undefined }
    }),
  )
  const template = read(join(dir, 'template.cpp'))
  return {
    ...node,
    status: nodeStatus(node, course, progress),
    title: (data.title as string) ?? node.title,
    summary: (data.summary as string) ?? '',
    lesson: body ? await md(body) : '',
    cheatsheet: await md(read(join(dir, 'cheatsheet.md'))),
    template: template ? await cpp(template) : '',
    anims: anims(node.id),
    problems,
  }
})
