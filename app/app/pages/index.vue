<script setup lang="ts">
const { data } = await useCourse()
const nodes = computed(() => data.value?.nodes ?? [])
const next = computed(() => data.value?.next)
const nextNode = computed(() => nodes.value.find((n) => n.id === next.value?.node))
const nextProblem = computed(() => nextNode.value?.problems.find((p) => p.id === next.value?.problem))
const solved = computed(() => nodes.value.flatMap((n) => n.problems).filter((p) => p.solved).length)
const total = computed(() => nodes.value.flatMap((n) => n.problems).length)
const mastered = computed(() => nodes.value.filter((n) => n.status === 'mastered').length)

const headline = computed(() => {
  const k = next.value?.kind
  if (k === 'review') return 'Review due'
  if (k === 'learn') return 'Learn a new pattern'
  if (k === 'solve') return 'Keep solving'
  return 'All caught up'
})
const command = computed(() => {
  const k = next.value?.kind, id = next.value?.problem
  if (k === 'review') return './dsa review'
  if (id) return `./dsa start ${id}`
  return './dsa next'
})
const rows = computed(() => {
  const by: Record<string, typeof nodes.value> = {}
  for (const n of nodes.value) (by[n.status] ??= []).push(n)
  return by
})
useHead({ title: 'Skill tree · DSA Coach' })
</script>

<template>
  <div class="wrap page">
    <section class="hero">
      <div class="next panel">
        <p class="kicker">{{ headline }}</p>
        <template v-if="nextNode">
          <h1>{{ nextNode.title }}</h1>
          <p v-if="nextProblem" class="mute">
            {{ next?.kind === 'review' ? 'Re-solve from a blank file' : 'Problem' }}:
            <strong class="ink">{{ nextProblem.id }}. {{ nextProblem.title }}</strong>
            <span class="chip" :class="{ l: nextProblem.role === 'core', r: nextProblem.role === 'stretch' }">{{ nextProblem.role }}</span>
          </p>
          <p v-else-if="next?.kind === 'learn'" class="mute">{{ nextNode.summary || 'Watch the concept animation, then read the lesson.' }}</p>
          <div class="actions">
            <NuxtLink :to="`/node/${nextNode.id}`" class="btn primary">Open the lesson</NuxtLink>
            <CopyCommand :text="command" />
          </div>
        </template>
        <template v-else>
          <h1>Nothing due today</h1>
          <p class="mute">Come back for tomorrow's reviews, or open any unlocked node.</p>
        </template>
      </div>
      <dl class="stats">
        <div><dt>Streak</dt><dd class="mono">{{ data?.stats.streak ?? 0 }}<small>d</small></dd></div>
        <div><dt>Due</dt><dd class="mono" :class="{ warn: data?.due.length }">{{ data?.due.length ?? 0 }}</dd></div>
        <div><dt>Solved</dt><dd class="mono">{{ solved }}<small>/{{ total }}</small></dd></div>
        <div><dt>Mastered</dt><dd class="mono">{{ mastered }}<small>/{{ nodes.length }}</small></dd></div>
      </dl>
    </section>

    <section class="map">
      <div class="map-head">
        <h2>The course</h2>
        <p class="legend mute">
          <span><i class="sw ring" /> passed reviews</span>
          <span><i class="sw soft" /> solved once</span>
          <span><i class="sw dash" /> no lesson yet</span>
        </p>
      </div>
      <SkillTree class="tree-view" :nodes="nodes" :next="next?.node" />
      <ol class="list-view">
        <li v-for="n in nodes" :key="n.id">
          <NuxtLink :to="`/node/${n.id}`" class="row" :class="[n.status, { next: n.id === next?.node }]">
            <span class="num mono">{{ n.id.slice(0, 2) }}</span>
            <span class="t">{{ n.title }}</span>
            <span class="chip" :class="{ hit: n.status === 'mastered', l: n.status === 'unlocked' }">{{ n.id === next?.node ? 'next' : n.status }}</span>
          </NuxtLink>
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.page { padding-top: 40px; }
.hero { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 24px; align-items: stretch; }
.next { padding: 28px 30px; }
.next h1 { margin: 10px 0 12px; }
.next p { margin: 0 0 6px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.ink { color: var(--ink); }
.actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
.stats { display: grid; grid-template-columns: repeat(2, 120px); gap: 12px; margin: 0; }
.stats div { padding: 16px; background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); }
.stats dt { font: 600 12px var(--mono); letter-spacing: 0.08em; text-transform: uppercase; color: var(--mute); }
.stats dd { margin: 6px 0 0; font-size: 30px; font-weight: 700; }
.stats dd small { font-size: 15px; color: var(--mute); font-weight: 500; }
.stats dd.warn { color: var(--r); }
.map { margin-top: 56px; }
.map-head { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 12px; margin-bottom: 8px; }
.legend { display: flex; gap: 18px; flex-wrap: wrap; margin: 0; font-size: 13px; }
.legend span { display: inline-flex; align-items: center; gap: 6px; }
.sw { width: 14px; height: 14px; border-radius: 50%; border: 3px solid var(--l); }
.sw.soft { border-color: rgba(45, 212, 191, 0.35); }
.sw.dash { border: 2px dashed var(--line); }
.list-view { display: none; list-style: none; padding: 0; margin: 16px 0 0; }
.row { display: grid; grid-template-columns: 36px 1fr auto; gap: 12px; align-items: center; padding: 14px 4px; border-bottom: 1px solid var(--line); text-decoration: none; }
.row .num { color: var(--l); font-weight: 700; }
.row.locked .num, .row.locked .t { color: var(--faint); }
.row.next .t { color: var(--l); }
@media (max-width: 720px) {
  .hero { grid-template-columns: 1fr; }
  .stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .stats dd { font-size: 22px; }
  .tree-view { display: none; }
  .list-view { display: block; }
}
</style>
