// Layered layout for the skill tree: row = longest prerequisite chain, x = slot within the row (0..1),
// ordered by the average x of each node's prerequisites so edges cross as little as possible.
type N = { id: string; prereqs: string[] }
export type Pos = { depth: number; x: number }

export function layoutTree(nodes: N[]): { pos: Record<string, Pos>; rows: string[][] } {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const depth = new Map<string, number>()
  const d = (id: string): number => {
    if (!depth.has(id)) depth.set(id, Math.max(-1, ...byId.get(id)!.prereqs.map(d)) + 1)
    return depth.get(id)!
  }
  nodes.forEach((n) => d(n.id))
  const rows: string[][] = []
  for (const n of nodes) (rows[depth.get(n.id)!] ??= []).push(n.id)
  const pos: Record<string, Pos> = {}
  for (const [r, row] of rows.entries()) {
    const key = (id: string) => {
      const ps = byId.get(id)!.prereqs.filter((p) => pos[p])
      return ps.length ? ps.reduce((s, p) => s + pos[p].x, 0) / ps.length : 0.5
    }
    row.sort((a, b) => key(a) - key(b) || a.localeCompare(b))
    row.forEach((id, i) => (pos[id] = { depth: r, x: (i + 1) / (row.length + 1) }))
  }
  return { pos, rows }
}
