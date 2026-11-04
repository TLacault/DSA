import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname } from 'node:path'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2',
}

// Serves course/ (animations and the kit) so the player can load compositions same-origin.
export default defineEventHandler((event) => {
  const file = resolveInside(COURSE, getRouterParam(event, 'path') ?? '')
  const type = file && TYPES[extname(file)]
  if (!file || !type || !existsSync(file) || !statSync(file).isFile()) throw createError({ statusCode: 404 })
  setHeader(event, 'content-type', type)
  setHeader(event, 'cache-control', 'no-cache')
  return readFileSync(file)
})
