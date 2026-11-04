<script setup lang="ts">
const { data } = await useCourse()
const nodeOf = (id: string) => data.value?.nodes.find((n) => n.id === id)
const last = (p: { attempts: { grade: string; date: string }[] }) => p.attempts.at(-1)
const day = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
useHead({ title: 'Reviews · DSA Coach' })
</script>

<template>
  <div class="wrap page">
    <p class="kicker">Spaced review</p>
    <h1>Reviews</h1>
    <p class="lede mute">Re-solve each one from a blank file, timed. <span class="mono">./dsa review</span> resets the due solution files to their stubs.</p>

    <section class="block">
      <h2>Due today <span class="count mono">{{ data?.due.length ?? 0 }}</span></h2>
      <div v-if="data?.due.length" class="rows">
        <div v-for="p in data.due" :key="p.id" class="row panel due">
          <div class="what">
            <NuxtLink :to="`/node/${p.node}`" class="node mono">{{ p.node.slice(0, 2) }} · {{ nodeOf(p.node)?.title }}</NuxtLink>
            <h3><span class="mono id">{{ p.id }}</span> {{ p.title }}</h3>
            <p v-if="last(p)" class="mute small">Last: {{ last(p)!.grade }} on {{ day(last(p)!.date) }}</p>
          </div>
          <CopyCommand :text="`./dsa start ${p.id}`" />
        </div>
        <CopyCommand class="reset" text="./dsa review" />
      </div>
      <p v-else class="empty mute">Nothing due. New work is on the <NuxtLink to="/">skill tree</NuxtLink>.</p>
    </section>

    <section class="block">
      <h2>Next 7 days</h2>
      <ol v-if="data?.upcoming.length" class="soon">
        <li v-for="p in data.upcoming" :key="p.id">
          <span class="mono date">{{ day(p.due!) }}</span>
          <span><span class="mono id">{{ p.id }}</span> {{ p.title }}</span>
          <span class="mute small">{{ nodeOf(p.node)?.title }}</span>
        </li>
      </ol>
      <p v-else class="empty mute">No reviews scheduled this week yet. Solve a problem and it'll come back tomorrow.</p>
    </section>
  </div>
</template>

<style scoped>
.page { padding-top: 40px; }
h1 { margin: 10px 0 10px; }
.lede { max-width: 60ch; margin: 0; }
.block { margin-top: 40px; }
.block h2 { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.count { font-size: 15px; padding: 2px 10px; border-radius: 99px; background: var(--r-soft); color: var(--r); }
.rows { display: grid; gap: 12px; }
.row { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 20px; flex-wrap: wrap; }
.row.due { border-left: 3px solid var(--r); }
.node { font-size: 12px; color: var(--l); text-decoration: none; }
.row h3 { margin: 6px 0 2px; }
.id { color: var(--mute); margin-right: 4px; }
.small { font-size: 13px; margin: 0; }
.reset { justify-self: start; }
.soon { list-style: none; margin: 0; padding: 0; }
.soon li { display: grid; grid-template-columns: 130px minmax(0, 1fr) auto; gap: 16px; align-items: baseline; padding: 12px 0; border-bottom: 1px solid var(--line); }
.date { color: var(--l); font-size: 13px; }
.empty { padding: 20px; border: 1px dashed var(--line); border-radius: var(--radius); }
@media (max-width: 600px) { .soon li { grid-template-columns: 1fr; gap: 2px; } }
</style>
