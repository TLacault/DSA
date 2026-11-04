import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { layoutTree } from '../app/utils/treeLayout'

const { nodes } = JSON.parse(readFileSync(new URL('../../course/curriculum.json', import.meta.url), 'utf8'))

test('depth is the longest prerequisite chain', () => {
  const { pos } = layoutTree(nodes)
  expect(pos['00-foundations'].depth).toBe(0)
  expect(pos['02-two-pointers'].depth).toBe(2)
  expect(pos['08-trees'].depth).toBe(4)
  expect(pos['18-mock-interviews'].depth).toBe(8)
})

test('every node sits strictly below all its prerequisites', () => {
  const { pos } = layoutTree(nodes)
  for (const n of nodes) for (const p of n.prereqs) expect(pos[n.id].depth).toBeGreaterThan(pos[p].depth)
})

test('slots within a row are distinct and within 0..1', () => {
  const { pos, rows } = layoutTree(nodes)
  for (const row of rows) {
    const xs = row.map((id) => pos[id].x)
    expect(new Set(xs).size).toBe(xs.length)
    for (const x of xs) expect(x).toBeGreaterThan(0) && expect(x).toBeLessThan(1)
  }
})
