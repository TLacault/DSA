import { isAbsolute, relative, resolve } from 'node:path'

// Repo root: the app lives in <repo>/app. DSA_ROOT overrides (tests, other checkouts).
export const ROOT = process.env.DSA_ROOT ?? resolve(process.cwd(), '..')
export const COURSE = resolve(ROOT, 'course')
export const PROGRESS = process.env.DSA_PROGRESS ?? resolve(ROOT, 'progress.json')

// Resolve rel under root, or null if it would escape it.
export function resolveInside(root: string, rel: string): string | null {
  if (isAbsolute(rel)) return null
  const full = resolve(root, rel)
  const back = relative(root, full)
  return back.startsWith('..') || isAbsolute(back) ? null : full
}
