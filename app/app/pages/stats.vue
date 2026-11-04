<script setup lang="ts">
const { data } = await useCourse()
const TARGET = 25
const attempts = computed(() => data.value?.stats.attempts ?? [])
const problems = computed(() => (data.value?.nodes ?? []).flatMap((n) => n.problems))
const titleOf = (id: number) => problems.value.find((p) => p.id === id)?.title ?? String(id)

const GRADES = ['clean', 'hinted', 'peeked', 'failed'] as const
const grades = computed(() => GRADES.map((g) => ({ g, n: attempts.value.filter((a) => a.grade === g).length })))
const maxGrade = computed(() => Math.max(1, ...grades.value.map((x) => x.n)))

const timed = computed(() => attempts.value.filter((a) => a.minutes > 0))
const median = computed(() => {
  const m = timed.value.map((a) => a.minutes).sort((a, b) => a - b)
  return m.length ? m[Math.floor((m.length - 1) / 2)] : null
})
const recent = computed(() => timed.value.slice(-12).reverse())
const maxMin = computed(() => Math.max(TARGET * 1.6, ...recent.value.map((a) => a.minutes)))

const nodes = computed(() => (data.value?.nodes ?? []).filter((n) => n.problems.length).map((n) => {
  const req = n.problems.filter((p) => p.role === 'core' || p.role === 'stretch')
  return { id: n.id, title: n.title, status: n.status, passed: req.filter((p) => p.passed).length, req: req.length,
    solved: n.problems.filter((p) => p.solved).length, total: n.problems.length }
}))
const tiles = computed(() => [
  { k: 'Streak', v: data.value?.stats.streak ?? 0, unit: 'days' },
  { k: 'Solved', v: problems.value.filter((p) => p.solved).length, unit: `of ${problems.value.length}` },
  { k: 'Mastered', v: (data.value?.nodes ?? []).filter((n) => n.status === 'mastered').length, unit: `of ${data.value?.nodes.length ?? 0} nodes` },
  { k: 'Median time', v: median.value ?? '–', unit: median.value == null ? 'no timed attempts' : `min · target ${TARGET}` },
])
useHead({ title: 'Stats · DSA Coach' })
</script>

<template>
  <div class="wrap page">
    <p class="kicker">Progress</p>
    <h1>Stats</h1>

    <dl class="tiles">
      <div v-for="t in tiles" :key="t.k" class="tile panel">
        <dt>{{ t.k }}</dt>
        <dd><span class="mono big">{{ t.v }}</span><span class="mute unit">{{ t.unit }}</span></dd>
      </div>
    </dl>

    <p v-if="!attempts.length" class="empty mute">No attempts yet. Record your first one from a problem card or with <span class="mono">./dsa done &lt;id&gt; &lt;grade&gt;</span>, and these fill in.</p>

    <div class="grid">
      <section class="panel box">
        <h2>Attempts by grade</h2>
        <ul class="bars" role="list">
          <li v-for="x in grades" :key="x.g" :title="`${x.g}: ${x.n} attempt${x.n === 1 ? '' : 's'}`">
            <span class="name">{{ x.g }}</span>
            <span class="track"><span class="fill" :style="{ width: `${(x.n / maxGrade) * 100}%` }" /></span>
            <span class="val mono">{{ x.n }}</span>
          </li>
        </ul>
      </section>

      <section class="panel box">
        <h2>Minutes per attempt</h2>
        <p class="mute note">Last {{ recent.length }} timed attempts. The line is the {{ TARGET }}-minute target.</p>
        <ul v-if="recent.length" class="bars time" role="list">
          <li v-for="(a, i) in recent" :key="i" :title="`${a.problem} ${titleOf(a.problem)}: ${a.minutes} min, ${a.grade}, ${a.date}`">
            <span class="name mono">{{ a.problem }}</span>
            <span class="track">
              <span class="fill" :class="{ over: a.minutes > TARGET }" :style="{ width: `${(a.minutes / maxMin) * 100}%` }" />
              <span class="target" :style="{ left: `${(TARGET / maxMin) * 100}%` }" />
            </span>
            <span class="val mono">{{ a.minutes }}</span>
          </li>
        </ul>
        <p v-else class="mute note">Use <span class="mono">./dsa start</span> before a problem and the time is recorded for you.</p>
      </section>
    </div>

    <section class="panel box nodes">
      <h2>Mastery by node</h2>
      <table>
        <thead><tr><th scope="col">Node</th><th scope="col">Core + stretch passed</th><th scope="col" class="num">Solved</th></tr></thead>
        <tbody>
          <tr v-for="n in nodes" :key="n.id">
            <td><NuxtLink :to="`/node/${n.id}`"><span class="mono">{{ n.id.slice(0, 2) }}</span> {{ n.title }}</NuxtLink></td>
            <td>
              <span class="meter" :title="`${n.passed} of ${n.req} passed a review`">
                <span class="fill" :class="{ done: n.status === 'mastered' }" :style="{ width: `${n.req ? (n.passed / n.req) * 100 : 0}%` }" />
              </span>
              <span class="mono val">{{ n.passed }}/{{ n.req }}</span>
            </td>
            <td class="num mono">{{ n.solved }}/{{ n.total }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<style scoped>
.page { padding-top: 40px; }
h1 { margin: 10px 0 28px; }
.tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin: 0 0 20px; }
.tile { padding: 18px 20px; }
.tile dt { font: 600 12px var(--mono); letter-spacing: 0.08em; text-transform: uppercase; color: var(--mute); }
.tile dd { margin: 8px 0 0; display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.big { font-size: 34px; font-weight: 700; line-height: 1; }
.unit { font-size: 13px; }
.empty { padding: 16px 20px; border: 1px dashed var(--line); border-radius: var(--radius); }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; margin: 20px 0; }
.box { padding: 22px 24px; }
.box h2 { font-size: 18px; margin-bottom: 14px; }
.note { font-size: 13px; margin: -6px 0 14px; }
.bars { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.bars li { display: grid; grid-template-columns: 70px minmax(0, 1fr) 40px; gap: 12px; align-items: center; font-size: 14px; }
.bars .name { color: var(--mute); }
.track { position: relative; height: 14px; }
.fill { display: block; height: 100%; background: var(--l); border-radius: 0 4px 4px 0; }
.fill.over { background: var(--r); }
.target { position: absolute; top: -4px; bottom: -4px; width: 2px; background: var(--ink); opacity: 0.55; }
.val { text-align: right; color: var(--ink); }
table { width: 100%; border-collapse: collapse; font-size: 14px; }
th { text-align: left; font: 600 12px var(--mono); letter-spacing: 0.06em; text-transform: uppercase; color: var(--mute); padding: 0 0 10px; }
td { padding: 10px 0; border-top: 1px solid var(--line); }
td a { text-decoration: none; }
td a:hover { color: var(--l); }
td .mono { color: var(--mute); margin-right: 4px; }
.num { text-align: right; }
.meter { display: inline-block; vertical-align: middle; width: min(220px, 40vw); height: 10px; border-radius: 5px; background: var(--panel-2); overflow: hidden; margin-right: 10px; }
.meter .fill { border-radius: 5px; }
.meter .fill.done { background: var(--hit); }
td .val { color: var(--ink); }
@media (max-width: 820px) { .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } .grid { grid-template-columns: minmax(0, 1fr); } }
</style>
