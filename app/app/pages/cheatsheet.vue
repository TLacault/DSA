<script setup lang="ts">
const { data: cards } = await useFetch('/api/cheatsheet')
const q = ref('')
const shown = computed(() => {
  const t = q.value.trim().toLowerCase()
  return (cards.value ?? []).filter((c) => !t || c.title.toLowerCase().includes(t) || c.text.toLowerCase().includes(t))
})
const print = () => window.print()
useHead({ title: 'Cheatsheet · DSA Coach' })
</script>

<template>
  <div class="wrap page">
    <header class="head">
      <div>
        <p class="kicker no-print">Every pattern on one page</p>
        <h1>Cheatsheet</h1>
      </div>
      <div class="tools no-print">
        <input v-model="q" type="search" placeholder="Filter: sorted, hash, overflow…" aria-label="Filter the cheatsheet">
        <button type="button" class="btn" @click="print">Print</button>
      </div>
    </header>
    <div class="cards">
      <article v-for="c in shown" :key="c.id" class="card panel">
        <p class="kicker">{{ c.id.slice(0, 2) }}</p>
        <h2>{{ c.title }}</h2>
        <div class="prose" v-html="c.html" />
      </article>
    </div>
    <p v-if="!shown.length" class="mute">No card mentions “{{ q }}”.</p>
  </div>
</template>

<style scoped>
.page { padding-top: 40px; }
.head { display: flex; justify-content: space-between; align-items: end; gap: 20px; flex-wrap: wrap; margin-bottom: 28px; }
.head h1 { margin-top: 10px; }
.tools { display: flex; gap: 8px; }
@media (max-width: 600px) { .tools { flex-wrap: wrap; width: 100%; } input { flex: 1; } }
input { min-width: min(320px, 100%); padding: 10px 14px; border-radius: 10px; border: 1px solid var(--line); background: var(--panel); color: var(--ink); font: 15px var(--display); }
input:focus { outline: none; border-color: var(--l); }
.cards { columns: 2 460px; column-gap: 20px; }
.card { break-inside: avoid; margin-bottom: 20px; padding: 22px 24px; }
.card h2 { font-size: 22px; margin: 6px 0 8px; }
.prose { font-size: 14px; line-height: 1.6; }
.prose :deep(h2) { font: 600 13px var(--mono); text-transform: uppercase; letter-spacing: 0.08em; color: var(--l); margin: 1.2em 0 0.4em; }
.prose :deep(pre.shiki) { font-size: 12.5px; padding: 12px 14px; }
@media print {
  .page { padding: 0; }
  .cards { columns: 2; }
  .card { border: 1px solid #ccc; background: #fff; color: #000; }
  .card .kicker, .prose :deep(h2) { color: #0f766e; }
  .prose :deep(pre.shiki) { background: #f6f8fa !important; border-color: #ddd; }
  .prose :deep(pre.shiki span) { color: #24292f !important; }
}
</style>
