<script setup lang="ts">
import gsap from 'gsap'
import { layoutTree } from '~/utils/treeLayout'

type P = { id: number; role: string; passed: boolean; solved: boolean }
type TreeNode = { id: string; title: string; prereqs: string[]; status: string; summary: string; hasLesson: boolean; problems: P[] }
const props = defineProps<{ nodes: TreeNode[]; next?: string }>()

const ROW = 156
const R = 34
const root = ref<HTMLElement>()
const width = ref(0)
const hovered = ref<string | null>(null)

const layout = computed(() => layoutTree(props.nodes))
const height = computed(() => layout.value.rows.length * ROW + 40)
const xy = (id: string) => {
  const p = layout.value.pos[id]
  return { x: p.x * width.value, y: p.depth * ROW + 50 }
}
const num = (id: string) => id.slice(0, 2)
const name = (id: string) => props.nodes.find((n) => n.id === id)!.title

// Mastery ring: core + stretch problems passed (outer arc), solved once (faint arc under it).
const required = (n: TreeNode) => n.problems.filter((p) => p.role === 'core' || p.role === 'stretch')
const share = (n: TreeNode, key: 'passed' | 'solved') => {
  const req = required(n)
  return req.length ? req.filter((p) => p[key]).length / req.length : 0
}
const CIRC = 2 * Math.PI * (R - 3)

const edges = computed(() =>
  props.nodes.flatMap((n) => n.prereqs.map((p) => {
    const a = xy(p), b = xy(n.id)
    // Leave from under the parent's label (two lines), arrive at the child's ring.
    const y0 = a.y + R + 44
    const m = (y0 + b.y - R) / 2
    return { from: p, to: n.id, d: `M${a.x},${y0} C${a.x},${m} ${b.x},${m} ${b.x},${b.y - R}` }
  })),
)

// Everything the hovered node depends on, so its path through the course lights up.
const chain = computed(() => {
  const set = new Set<string>()
  const walk = (id: string) => { if (set.has(id)) return; set.add(id); props.nodes.find((n) => n.id === id)?.prereqs.forEach(walk) }
  if (hovered.value) walk(hovered.value)
  return set
})
const edgeClass = (e: { from: string; to: string }) => ({
  lit: chain.value.has(e.to) && chain.value.has(e.from),
  live: e.to === props.next,
  open: props.nodes.find((n) => n.id === e.to)?.status !== 'locked',
  dim: hovered.value && !(chain.value.has(e.to) && chain.value.has(e.from)),
})

const card = computed(() => {
  const n = props.nodes.find((x) => x.id === hovered.value)
  if (!n || !width.value) return null
  const { x, y } = xy(n.id)
  const right = x < width.value * 0.62
  const req = required(n)
  return { n, right, style: { top: `${y - 40}px`, left: right ? `${x + R + 18}px` : 'auto', right: right ? 'auto' : `${width.value - x + R + 18}px` },
    passed: req.filter((p) => p.passed).length, total: req.length, solved: n.problems.filter((p) => p.solved).length }
})

onMounted(() => {
  const ro = new ResizeObserver(([e]) => (width.value = e.contentRect.width))
  ro.observe(root.value!)
  onBeforeUnmount(() => ro.disconnect())
})

// Entrance: edges draw in row by row, nodes pop in after their row's edges.
useGsap(root, (mm) => {
  mm.add(MOTION_OK, () => {
    nextTick(() => {
      const q = gsap.utils.selector(root.value!)
      q('path.edge').forEach((p) => {
        const len = (p as SVGPathElement).getTotalLength()
        const depth = layout.value.pos[(p as SVGPathElement).dataset.to!].depth
        gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.5, delay: 0.15 + depth * 0.09, ease: 'power2.out', clearProps: 'strokeDasharray,strokeDashoffset' })
      })
      q('.node').forEach((el) => {
        const depth = layout.value.pos[(el as HTMLElement).dataset.id!].depth
        gsap.fromTo(el, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45, delay: 0.1 + depth * 0.09, ease: 'back.out(1.8)', clearProps: 'opacity,transform' })
      })
    })
  })
})
</script>

<template>
  <div ref="root" class="tree" :style="{ height: `${height}px` }" @mouseleave="hovered = null">
    <svg v-if="width" class="edges" :width="width" :height="height" aria-hidden="true">
      <path v-for="e in edges" :key="e.from + e.to" class="edge" :class="edgeClass(e)" :d="e.d" :data-to="e.to" />
    </svg>
    <template v-if="width">
      <NuxtLink
        v-for="n in nodes" :key="n.id" :to="`/node/${n.id}`" class="node" :class="[n.status, { next: n.id === next, empty: !n.hasLesson }]"
        :data-id="n.id" :style="{ left: `${xy(n.id).x}px`, top: `${xy(n.id).y}px` }"
        :aria-label="`${n.title}: ${n.status}${n.id === next ? ', up next' : ''}`"
        @mouseenter="hovered = n.id" @focus="hovered = n.id" @blur="hovered = null"
      >
        <svg class="ring" :width="R * 2" :height="R * 2" aria-hidden="true">
          <circle class="track" :cx="R" :cy="R" :r="R - 3" />
          <circle v-if="share(n, 'solved')" class="solved" :cx="R" :cy="R" :r="R - 3" :stroke-dasharray="`${share(n, 'solved') * CIRC} ${CIRC}`" />
          <circle v-if="share(n, 'passed')" class="passed" :cx="R" :cy="R" :r="R - 3" :stroke-dasharray="`${share(n, 'passed') * CIRC} ${CIRC}`" />
        </svg>
        <span class="num">{{ num(n.id) }}</span>
        <span class="label">{{ n.title }}</span>
      </NuxtLink>
    </template>
    <Transition name="card">
      <div v-if="card" class="card panel" :style="card.style" role="status">
        <p class="kicker">{{ card.n.id === next ? 'Up next' : card.n.status }}</p>
        <h3>{{ card.n.title }}</h3>
        <p v-if="card.n.summary" class="sum">{{ card.n.summary }}</p>
        <p v-else class="sum mute">No lesson yet: ask Claude to run <span class="mono">dsa-lesson</span> for this node.</p>
        <p v-if="card.total" class="meta mono">{{ card.passed }}/{{ card.total }} core+stretch passed · {{ card.solved }}/{{ card.n.problems.length }} solved</p>
        <p v-if="card.n.prereqs.length" class="meta mute">Needs {{ card.n.prereqs.map(name).join(', ') }}</p>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.tree { position: relative; }
.edges { position: absolute; inset: 0; overflow: visible; }
.edge { fill: none; stroke: var(--line); stroke-width: 2; transition: stroke 0.25s, opacity 0.25s; }
.edge.open { stroke: #3d4651; }
.edge.live { stroke: var(--l); stroke-dasharray: 6 8; animation: flow 1.2s linear infinite; }
.edge.lit { stroke: var(--l); stroke-width: 3; }
.edge.dim { opacity: 0.35; }
@keyframes flow { to { stroke-dashoffset: -28; } }

.node {
  position: absolute; width: 68px; height: 68px; margin: -34px 0 0 -34px; border-radius: 50%;
  display: grid; place-items: center; text-decoration: none; background: var(--panel);
  transition: transform 0.25s var(--ease), background 0.25s;
}
.node:hover, .node:focus-visible { transform: scale(1.08); background: var(--panel-2); }
.ring { position: absolute; inset: 0; transform: rotate(-90deg); }
.ring circle { fill: none; stroke-width: 4; }
.track { stroke: var(--line); }
.solved { stroke: rgba(45, 212, 191, 0.35); stroke-linecap: round; }
.passed { stroke: var(--l); stroke-linecap: round; transition: stroke-dasharray 0.6s var(--ease); }
.num { font: 700 20px var(--mono); }
.label {
  position: absolute; top: 76px; left: 50%; translate: -50% 0; width: max-content; max-width: 140px; text-align: center;
  font: 500 13px/1.3 var(--display); color: var(--mute); pointer-events: none;
  padding: 1px 6px; border-radius: 6px; background: var(--ground); /* sits over edges passing behind */
}
.node.locked .num, .node.locked .label { color: var(--faint); }
.node.locked { background: var(--ground); }
.node.empty .track { stroke-dasharray: 3 5; }
.node.mastered { background: var(--hit-soft); }
.node.mastered .passed { stroke: var(--hit); }
.node.mastered .num { color: var(--hit); }
.node.next .label { color: var(--ink); }
.node.next::after {
  content: ''; position: absolute; inset: -8px; border-radius: 50%; border: 2px solid var(--l);
  animation: breathe 2.4s var(--ease) infinite; pointer-events: none;
}
@keyframes breathe { 0%, 100% { opacity: 0.15; scale: 0.94; } 50% { opacity: 0.8; scale: 1.04; } }

.card { position: absolute; z-index: 5; width: 280px; padding: 16px 18px; pointer-events: none; box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45); }
.card h3 { margin: 6px 0 8px; }
.card .sum { margin: 0 0 10px; font-size: 14px; line-height: 1.5; }
.card .meta { margin: 4px 0 0; font-size: 12px; }
.card-enter-active, .card-leave-active { transition: opacity 0.15s, translate 0.15s var(--ease); }
.card-enter-from, .card-leave-to { opacity: 0; translate: 0 6px; }
</style>
