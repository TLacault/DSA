import { join } from 'node:path'
import { md } from '../utils/render'

export default defineEventHandler(async () => ({ html: await md(read(join(ROOT, 'docs', 'GUIDE.md'))) }))
