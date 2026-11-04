import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DSA = fileURLToPath(new URL('../dsa', import.meta.url))

function run(args: string[], env: Record<string, string> = {}) {
  const r = spawnSync(DSA, args, { encoding: 'utf8', env: { ...process.env, ...env } })
  return { code: r.status, out: r.stdout + r.stderr }
}
const tmp = () => {
  const d = mkdtempSync(join(tmpdir(), 'dsa-cli-'))
  return { DSA_PROGRESS: join(d, 'progress.json'), DSA_TIMER: join(d, 'timer.json') }
}

test('next on a fresh start points at node 00', () => {
  const r = run(['next'], tmp())
  assert.equal(r.code, 0)
  assert.match(r.out, /Learn.*00-foundations/)
})

test('done rejects unknown grades with the list of valid ones', () => {
  const r = run(['done', '167', 'bogus'], tmp())
  assert.equal(r.code, 2)
  assert.match(r.out, /clean.*hinted.*peeked.*failed/)
})

test('unknown problem exits 2 with suggestions', () => {
  const r = run(['test', '16'], tmp())
  assert.equal(r.code, 2)
  assert.match(r.out, /167/)
  assert.equal(run(['test', '99999'], tmp()).code, 2)
})

test('start then done records an attempt and schedules a review', () => {
  const env = tmp()
  assert.equal(run(['start', '167'], env).code, 0)
  const r = run(['done', '167', 'hinted'], env)
  assert.equal(r.code, 0)
  assert.match(r.out, /next review/i)
  const p = JSON.parse(readFileSync(env.DSA_PROGRESS, 'utf8'))
  assert.equal(p.attempts[0].problem, 167)
  assert.equal(p.attempts[0].grade, 'hinted')
})

test('unknown command prints usage', () => {
  const r = run(['nope'])
  assert.equal(r.code, 2)
  assert.match(r.out, /usage/i)
})
