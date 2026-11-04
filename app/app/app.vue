<script setup lang="ts">
const { data } = await useCourse()
const due = computed(() => data.value?.due.length ?? 0)
const links = [
  { to: '/', label: 'Skill tree' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/cheatsheet', label: 'Cheatsheet' },
  { to: '/stats', label: 'Stats' },
  { to: '/guide', label: 'Guide' },
]
</script>

<template>
  <NuxtRouteAnnouncer />
  <header class="top no-print">
    <div class="wrap bar">
      <NuxtLink to="/" class="brand"><span class="dot" aria-hidden="true" />DSA Coach</NuxtLink>
      <nav aria-label="Main">
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="nav">
          {{ l.label }}<span v-if="l.to === '/reviews' && due" class="badge" :aria-label="`${due} due`">{{ due }}</span>
        </NuxtLink>
      </nav>
    </div>
  </header>
  <main>
    <NuxtPage :transition="{ name: 'page', mode: 'out-in' }" />
  </main>
</template>

<style scoped>
.top { position: sticky; top: 0; z-index: 20; background: rgba(13, 17, 23, 0.86); backdrop-filter: blur(12px); border-bottom: 1px solid var(--line); }
.bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 60px; flex-wrap: wrap; }
.brand { display: flex; align-items: center; gap: 10px; font: 700 18px var(--display); text-decoration: none; letter-spacing: -0.01em; }
.dot { width: 10px; height: 10px; border-radius: 50%; background: var(--l); box-shadow: 0 0 0 4px var(--l-soft); }
nav { display: flex; gap: 2px; overflow-x: auto; scrollbar-width: none; }
.nav { position: relative; padding: 8px 12px; border-radius: 8px; color: var(--mute); text-decoration: none; font: 500 14px var(--display); white-space: nowrap; transition: color 0.2s, background 0.2s; }
.nav:hover { color: var(--ink); }
.nav.router-link-exact-active { color: var(--ink); background: var(--panel); }
.badge { margin-left: 6px; padding: 1px 7px; border-radius: 99px; background: var(--r); color: #241500; font: 700 11px/1.5 var(--mono); }
main { padding-bottom: 96px; }
@media (max-width: 640px) { .bar { padding-block: 8px; } nav { width: 100%; } }
</style>
