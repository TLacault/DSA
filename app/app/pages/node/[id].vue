<script setup lang="ts">
const route = useRoute()
const id = computed(() => String(route.params.id))
const { data: node, error, refresh } = await useFetch(() => `/api/node/${id.value}`, { key: `node-${id.value}` })

const ORDER = ['warmup', 'core', 'stretch']
const main = computed(() => (node.value?.problems ?? []).filter((p) => p.role !== 'extra').sort((a, b) => ORDER.indexOf(a.role) - ORDER.indexOf(b.role)))
const extra = computed(() => (node.value?.problems ?? []).filter((p) => p.role === 'extra'))
const concept = computed(() => (node.value?.anims.includes('concept') ? `/course/${id.value}/anim/concept.html` : ''))
const sections = computed(() => [
  concept.value && { id: 'watch', label: 'Watch' },
  node.value?.lesson && { id: 'read', label: 'Read' },
  concept.value && { id: 'predict', label: 'Predict' },
  main.value.length && { id: 'solve', label: 'Solve' },
].filter(Boolean) as { id: string; label: string }[])

async function recorded() {
  await Promise.all([refresh(), refreshCourse()])
}
useHead({ title: () => `${node.value?.title ?? 'Node'} · DSA Coach` })
</script>

<template>
  <div v-if="error" class="wrap page">
    <h1>Node not found</h1>
    <p class="mute">There's no node called <span class="mono">{{ id }}</span>. <NuxtLink to="/">Back to the skill tree</NuxtLink></p>
  </div>
  <div v-else-if="node" class="wrap page">
    <NuxtLink to="/" class="back mute">← Skill tree</NuxtLink>
    <header class="head">
      <p class="kicker">Node {{ node.id.slice(0, 2) }} · {{ node.status }}</p>
      <h1>{{ node.title }}</h1>
      <p v-if="node.summary" class="lede">{{ node.summary }}</p>
    </header>

    <nav v-if="sections.length" class="steps no-print" aria-label="Lesson steps">
      <a v-for="(s, i) in sections" :key="s.id" :href="`#${s.id}`"><span class="mono">{{ i + 1 }}</span>{{ s.label }}</a>
    </nav>

    <div v-if="!node.lesson && !main.length" class="empty panel">
      <h2>This node has no lesson yet</h2>
      <p class="mute">Lessons are generated one node at a time, just ahead of where you are. Ask Claude:</p>
      <CopyCommand :text="`run dsa-lesson for ${node.id}`" />
    </div>

    <section v-if="concept" id="watch" class="block">
      <h2>Watch</h2>
      <p class="mute">Play it once through, then step through it with <kbd>←</kbd> <kbd>→</kbd>.</p>
      <AnimPlayer :src="concept" :label="`${node.title} concept animation`" />
    </section>

    <section v-if="node.lesson" id="read" class="block read">
      <h2>Read</h2>
      <div class="cols">
        <div class="prose" v-html="node.lesson" />
        <aside class="side">
          <div v-if="node.cheatsheet" class="sheet panel">
            <p class="kicker">Cheatsheet card</p>
            <div class="prose small" v-html="node.cheatsheet" />
          </div>
        </aside>
      </div>
      <div v-if="node.template" class="tpl">
        <h3>Template</h3>
        <p class="mute">The reusable skeleton. Comments mark the parts you adapt.</p>
        <div v-html="node.template" />
      </div>
    </section>

    <section v-if="concept" id="predict" class="block">
      <h2>Predict</h2>
      <p class="mute">The animation is frozen just before a decision. Say what happens next before you reveal it.</p>
      <AnimPlayer :src="concept" :freeze-at="-1" :label="`${node.title} predict exercise`" />
    </section>

    <section v-if="main.length" id="solve" class="block">
      <h2>Solve</h2>
      <p class="mute">25 minutes each, from a blank file. Warm-up, then core, then the stretch, which reuses an earlier pattern.</p>
      <div class="cards">
        <ProblemCard v-for="p in main" :key="p.id" :problem="p" :node="node.id" @recorded="recorded" />
      </div>
      <template v-if="extra.length">
        <h3 class="more">More practice</h3>
        <div class="cards">
          <ProblemCard v-for="p in extra" :key="p.id" :problem="p" :node="node.id" @recorded="recorded" />
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
.page { padding-top: 28px; }
.back { text-decoration: none; font-size: 14px; }
.back:hover { color: var(--ink); }
.head { margin: 18px 0 24px; }
.head h1 { margin: 10px 0 12px; }
.lede { font-size: 19px; color: #c9d1d9; max-width: 60ch; margin: 0; }
.steps { position: sticky; top: 60px; z-index: 10; display: flex; gap: 4px; padding: 10px 0; margin-bottom: 8px; background: rgba(13, 17, 23, 0.9); backdrop-filter: blur(10px); overflow-x: auto; scrollbar-width: none; border-bottom: 1px solid var(--line); }
.steps a { display: inline-flex; gap: 8px; align-items: center; padding: 7px 12px; border-radius: 8px; color: var(--mute); text-decoration: none; font-weight: 500; white-space: nowrap; }
.steps a:hover { color: var(--ink); background: var(--panel); }
.steps a span { color: var(--l); font-size: 12px; }
.block { padding-top: 48px; scroll-margin-top: 120px; }
.block > h2 { margin-bottom: 6px; }
.block > p.mute { margin: 0 0 18px; }
kbd { font: 12px var(--mono); padding: 1px 6px; border: 1px solid var(--line); border-bottom-width: 2px; border-radius: 5px; }
.cols { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 40px; align-items: start; margin-top: 18px; }
.side { position: sticky; top: 130px; }
.sheet { padding: 18px 20px; }
.prose.small { font-size: 14px; line-height: 1.6; }
.prose.small :deep(h2) { font-size: 15px; margin: 1.2em 0 0.4em; color: var(--l); font-family: var(--mono); text-transform: uppercase; letter-spacing: 0.06em; }
.prose.small :deep(pre.shiki) { font-size: 12px; padding: 12px; }
.tpl { margin-top: 32px; }
.tpl p { margin: 4px 0 14px; }
.cards { display: grid; gap: 18px; }
.more { margin: 40px 0 16px; }
.empty { padding: 28px; margin-top: 24px; }
.empty p { margin: 8px 0 16px; }
@media (max-width: 980px) { .cols { grid-template-columns: minmax(0, 1fr); } .side { position: static; } }
</style>
