<script setup lang="ts">
type Attempt = { date: string; grade: string; minutes: number; review: boolean }
type Problem = {
  id: number; title: string; url: string; difficulty: string; role: string; patterns: string[]; hints: string[]
  summary: string; complexity?: string; anim?: string; attempts: Attempt[]; solved: boolean; passed: boolean; due?: string; reference?: string
}
const props = defineProps<{ problem: Problem; node: string }>()
const emit = defineEmits<{ recorded: [] }>()

// Hints revealed so far, remembered per problem in this browser (a convenience, not a record).
const key = `dsa-hints-${props.problem.id}`
const shown = ref(0)
onMounted(() => { try { shown.value = Number(localStorage.getItem(key) ?? 0) } catch { /* storage blocked */ } })
function nextHint() {
  shown.value = Math.min(shown.value + 1, props.problem.hints.length)
  try { localStorage.setItem(key, String(shown.value)) } catch { /* storage blocked */ }
}

const GRADES = [
  { id: 'clean', label: 'Clean', help: 'no hints' },
  { id: 'hinted', label: 'Hinted', help: 'used hints' },
  { id: 'peeked', label: 'Peeked', help: 'saw a solution' },
  { id: 'failed', label: 'Failed', help: "didn't get it" },
]
const grade = ref(shown.value ? 'hinted' : 'clean')
watch(shown, (n) => { if (n && grade.value === 'clean') grade.value = 'hinted' })
const minutes = ref<number | null>(null)
const sending = ref(false)
const error = ref('')
const open = ref(false)

async function record() {
  sending.value = true
  error.value = ''
  try {
    await $fetch('/api/attempts', { method: 'POST', body: { problem: props.problem.id, grade: grade.value, minutes: minutes.value ?? 0 } })
    try { localStorage.removeItem(key) } catch { /* storage blocked */ }
    shown.value = 0
    open.value = false
    emit('recorded')
  } catch (e: any) {
    error.value = e?.data?.statusMessage ?? 'Could not record the attempt.'
  } finally {
    sending.value = false
  }
}

const status = computed(() => {
  const p = props.problem
  if (p.passed) return { text: 'passed review', cls: 'hit' }
  if (p.solved) return { text: `solved · review ${p.due}`, cls: 'l' }
  if (p.attempts.length) return { text: `retry ${p.due}`, cls: 'r' }
  return null
})
const animSrc = computed(() => (props.problem.anim ? `/course/${props.node}/anim/${props.problem.anim}.html` : ''))
</script>

<template>
  <article class="card panel" :class="problem.role">
    <header>
      <div class="chips">
        <span class="chip" :class="{ l: problem.role === 'core', r: problem.role === 'stretch' }">{{ problem.role }}</span>
        <span class="chip">{{ problem.difficulty }}</span>
        <span v-if="status" class="chip" :class="status.cls">{{ status.text }}</span>
      </div>
      <h3><span class="mono id">{{ problem.id }}</span> {{ problem.title }}</h3>
    </header>
    <p class="sum">{{ problem.summary }}</p>

    <div class="row">
      <a :href="problem.url" target="_blank" rel="noopener" class="btn">LeetCode ↗</a>
      <CopyCommand :text="`./dsa start ${problem.id}`" />
      <CopyCommand :text="`./dsa test ${problem.id}`" />
    </div>

    <div class="hints">
      <ol v-if="shown" class="ladder">
        <li v-for="(h, i) in problem.hints.slice(0, shown)" :key="i"><span class="mono rung">{{ i + 1 }}</span>{{ h }}</li>
      </ol>
      <button v-if="shown < problem.hints.length" type="button" class="btn ghost" @click="nextHint">
        {{ shown ? 'Next hint' : 'Stuck? Show a hint' }} <span class="mono mute">{{ shown + 1 }}/{{ problem.hints.length }}</span>
      </button>
    </div>

    <div class="record">
      <button v-if="!open" type="button" class="btn" @click="open = true">Record an attempt</button>
      <form v-else @submit.prevent="record">
        <fieldset>
          <legend>How did it go?</legend>
          <label v-for="g in GRADES" :key="g.id" class="grade" :class="[g.id, { on: grade === g.id }]">
            <input v-model="grade" type="radio" name="grade" :value="g.id">
            <span>{{ g.label }}</span><small>{{ g.help }}</small>
          </label>
        </fieldset>
        <label class="mins">Minutes <input v-model.number="minutes" type="number" min="0" max="600" inputmode="numeric" placeholder="25"></label>
        <div class="row">
          <button type="submit" class="btn primary" :disabled="sending">{{ sending ? 'Saving…' : 'Save' }}</button>
          <button type="button" class="btn" @click="open = false">Cancel</button>
        </div>
        <p v-if="error" class="err" role="alert">{{ error }}</p>
      </form>
      <ul v-if="problem.attempts.length" class="history">
        <li v-for="(a, i) in problem.attempts" :key="i" class="mono">{{ a.date }} · {{ a.grade }}{{ a.minutes ? ` · ${a.minutes} min` : '' }}{{ a.review ? ' · review' : '' }}</li>
      </ul>
    </div>

    <section v-if="problem.reference" class="debrief">
      <h4 class="kicker">Debrief</h4>
      <p v-if="problem.complexity" class="mono cx">{{ problem.complexity }}</p>
      <div class="ref" v-html="problem.reference" />
      <AnimPlayer v-if="animSrc" :src="animSrc" :label="`Solution animation for ${problem.title}`" />
    </section>
    <p v-else class="locked mute">The reference solution and its animation unlock once you record an attempt.</p>
  </article>
</template>

<style scoped>
.card { padding: 22px 24px; display: grid; gap: 16px; border-left: 3px solid var(--line); }
.card.core { border-left-color: var(--l); }
.card.stretch { border-left-color: var(--r); }
.chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
h3 { font-size: 22px; }
.id { color: var(--mute); font-weight: 600; margin-right: 4px; }
.sum { margin: 0; color: #c9d1d9; max-width: 72ch; }
.row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.btn.ghost { background: none; border-style: dashed; }
.ladder { list-style: none; margin: 0 0 10px; padding: 0; display: grid; gap: 8px; }
.ladder li { display: grid; grid-template-columns: 28px 1fr; gap: 8px; padding: 10px 12px; border-radius: 10px; background: var(--r-soft); border: 1px solid rgba(245, 158, 11, 0.25); font-size: 15px; }
.rung { color: var(--r); font-weight: 700; }
fieldset { border: 0; padding: 0; margin: 0 0 12px; display: flex; flex-wrap: wrap; gap: 8px; }
legend { font-weight: 600; margin-bottom: 8px; }
.grade { display: grid; padding: 10px 14px; border: 1px solid var(--line); border-radius: 10px; cursor: pointer; min-width: 110px; transition: border-color 0.2s, background 0.2s; }
.grade input { position: absolute; opacity: 0; pointer-events: none; }
.grade small { color: var(--mute); font-size: 12px; }
.grade.on.clean, .grade.on.hinted { border-color: var(--l); background: var(--l-soft); }
.grade.on.peeked { border-color: var(--r); background: var(--r-soft); }
.grade.on.failed { border-color: var(--bad); background: rgba(248, 113, 113, 0.1); }
.grade:has(input:focus-visible) { outline: 2px solid var(--l); outline-offset: 2px; }
.mins { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 12px; color: var(--mute); }
.mins input { width: 90px; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--ground); color: var(--ink); font: 14px var(--mono); }
.err { color: var(--bad); margin: 8px 0 0; }
.history { list-style: none; padding: 0; margin: 12px 0 0; display: flex; flex-wrap: wrap; gap: 6px; }
.history li { font-size: 12px; color: var(--mute); padding: 4px 8px; border: 1px solid var(--line); border-radius: 6px; }
.debrief { display: grid; gap: 12px; padding-top: 16px; border-top: 1px solid var(--line); }
.debrief h4 { margin: 0; }
.cx { margin: 0; color: var(--hit); font-size: 14px; }
.ref :deep(pre.shiki) { margin: 0; }
.locked { margin: 0; font-size: 14px; }
</style>
