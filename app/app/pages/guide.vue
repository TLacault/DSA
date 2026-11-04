<script setup lang="ts">
const { data } = await useFetch('/api/guide')
useHead({ title: 'Guide · DSA Coach' })
</script>

<template>
  <div class="wrap page">
    <p class="kicker">How to use this</p>
    <h1>Guide</h1>
    <p class="lede mute">The routine, the commands, and the skills. The same text lives in <span class="mono">docs/GUIDE.md</span>.</p>
    <article class="prose guide" v-html="data?.html" />
  </div>
</template>

<style scoped>
.page { padding-top: 40px; }
h1 { margin: 10px 0 10px; }
.lede { margin: 0 0 24px; }
.guide { max-width: 860px; }
.guide :deep(h2) { padding-top: 24px; border-top: 1px solid var(--line); }
.guide :deep(td:first-child code) { white-space: nowrap; }
</style>
