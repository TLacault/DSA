<script setup lang="ts">
import { labelsOf, type StepLabel } from '~/utils/labels'

// Plays a HyperFrames composition by driving its paused GSAP timeline (window.__timelines.main)
// inside a same-origin iframe. freezeAt = Predict mode: stop on that step, hide what follows.
type Timeline = {
  labels: Record<string, number>; duration(): number; time(): number; seek(t: number): Timeline; play(): Timeline
  pause(): Timeline; paused(): boolean; timeScale(v: number): Timeline; tweenTo(t: number, vars?: object): unknown
  eventCallback(type: string, cb: (() => void) | null): Timeline
}
const props = defineProps<{ src: string; freezeAt?: number; label?: string }>()
const emit = defineEmits<{ revealed: [] }>()

const box = ref<HTMLElement>()
const frame = ref<HTMLIFrameElement>()
const scale = ref(0.5)
const state = ref<'loading' | 'ready' | 'error'>('loading')
const playing = ref(false)
const time = ref(0)
const duration = ref(1)
const labels = ref<StepLabel[]>([])
const rate = ref(1)
const frozen = ref(false)
let tl: Timeline | null = null
// The tween driving the timeline for a step or a reveal. Any new action kills it first,
// or it keeps pulling the time back toward its own target.
let driver: { kill(): void } | null = null
const stopDriver = () => { driver?.kill(); driver = null }
// GSAP's seek() suppresses onUpdate, so every jump syncs the readout itself.
const seekTo = (t: number) => { tl!.pause().seek(t); time.value = tl!.time() }
const drive = (to: number) => {
  stopDriver()
  driver = tl!.tweenTo(to, { onComplete: () => { playing.value = false; driver = null } }) as { kill(): void }
}

const RATES = [0.5, 1, 1.5, 2]
const current = computed(() => [...labels.value].reverse().find((l) => l.time <= time.value + 0.02)?.n ?? 0)
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function attach() {
  const win = frame.value?.contentWindow as (Window & { __timelines?: Record<string, Timeline> }) | null
  let tries = 0
  const poll = () => {
    const t = win?.__timelines?.main
    if (t) return ready(t)
    if (++tries > 150) return (state.value = 'error')
    requestAnimationFrame(poll)
  }
  poll()
}

function ready(t: Timeline) {
  tl = t
  labels.value = labelsOf(t)
  duration.value = t.duration()
  t.eventCallback('onUpdate', () => (time.value = t.time()))
  t.eventCallback('onComplete', () => (playing.value = false))
  state.value = 'ready'
  if (props.freezeAt && labels.value.length) freeze()
}

function freeze() {
  const step = labels.value.find((l) => l.n === props.freezeAt) ?? labels.value[Math.floor(labels.value.length / 2)]
  seekTo(step.time)
  frozen.value = true
}

function reveal() {
  const nextStep = labels.value.find((l) => l.time > time.value + 0.02)
  frozen.value = false
  playing.value = true
  tl!.timeScale(1)
  drive(nextStep ? nextStep.time - 0.05 : duration.value)
  emit('revealed')
}

function toggle() {
  if (!tl || frozen.value) return
  stopDriver()
  if (playing.value) { tl.pause(); playing.value = false; return }
  if (time.value >= duration.value - 0.05) seekTo(0)
  tl.timeScale(rate.value).play()
  playing.value = true
}

function step(dir: 1 | -1) {
  if (!tl || frozen.value || !labels.value.length) return
  stopDriver()
  if (dir > 0) {
    const nextStep = labels.value.find((l) => l.time > time.value + 0.05)
    const end = labels.value.find((l) => l.time > (nextStep?.time ?? Infinity) + 0.05)?.time ?? duration.value
    if (!nextStep) return
    seekTo(nextStep.time)
    playing.value = true
    tl.timeScale(rate.value)
    drive(end - 0.05)
  } else {
    const prev = [...labels.value].reverse().find((l) => l.time < time.value - 0.6) ?? labels.value[0]
    seekTo(prev.time)
    playing.value = false
  }
}

function scrub(e: Event) {
  if (!tl || frozen.value) return
  const v = Number((e.target as HTMLInputElement).value)
  stopDriver()
  seekTo(v)
  playing.value = false
}

function setRate(r: number) {
  rate.value = r
  if (tl && playing.value) tl.timeScale(r)
}

function onKey(e: KeyboardEvent) {
  if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle() }
  else if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
}

onMounted(() => {
  const ro = new ResizeObserver(([e]) => (scale.value = e.contentRect.width / 1920))
  ro.observe(box.value!)
  onBeforeUnmount(() => {
    ro.disconnect()
    stopDriver()
    tl?.pause()
    tl?.eventCallback('onUpdate', null)
  })
})
</script>

<template>
  <figure class="player" tabindex="0" :aria-label="label ?? 'Animation player'" @keydown="onKey">
    <div ref="box" class="stage" @click="toggle">
      <iframe
        ref="frame" :src="src" title="Animation" tabindex="-1" loading="lazy"
        :style="{ transform: `scale(${scale})` }" @load="attach"
      />
      <div v-if="state === 'loading'" class="veil">Loading animation…</div>
      <div v-else-if="state === 'error'" class="veil">This animation didn't load. Run <span class="mono">./dsa check</span> on it.</div>
      <div v-else-if="frozen" class="veil predict" @click.stop>
        <p class="kicker">Predict</p>
        <p class="q">What happens at the next step, and why?</p>
        <p class="mute hint">Say it out loud or write it down, then check.</p>
        <button type="button" class="btn primary" @click="reveal">Reveal</button>
      </div>
      <button v-else-if="!playing" type="button" class="big" aria-label="Play" @click.stop="toggle">
        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
      </button>
    </div>

    <div v-if="!freezeAt || !frozen" class="controls" :class="{ off: state !== 'ready' }">
      <button type="button" class="ctl" :aria-label="playing ? 'Pause' : 'Play'" @click="toggle">
        <svg v-if="playing" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" /></svg>
        <svg v-else viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
      </button>
      <button type="button" class="ctl" aria-label="Previous step" :disabled="!labels.length" @click="step(-1)">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z" fill="currentColor" /></svg>
      </button>
      <button type="button" class="ctl" aria-label="Next step" :disabled="!labels.length" @click="step(1)">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5v14l11-7z" fill="currentColor" /></svg>
      </button>
      <div class="track">
        <input type="range" min="0" :max="duration" step="0.01" :value="time" aria-label="Seek" @input="scrub">
        <span v-for="l in labels" :key="l.name" class="tick" :class="{ on: l.n <= current }" :style="{ left: `${(l.time / duration) * 100}%` }" />
      </div>
      <span class="readout mono">
        <template v-if="labels.length">step {{ current }}/{{ labels.length }} · </template>{{ fmt(time) }}
      </span>
      <div class="rates" role="group" aria-label="Speed">
        <button v-for="r in RATES" :key="r" type="button" class="rate mono" :class="{ on: rate === r }" @click="setRate(r)">{{ r }}×</button>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.player { margin: 0; border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; background: #0d1117; outline-offset: 4px; }
.stage { position: relative; aspect-ratio: 16 / 9; overflow: hidden; cursor: pointer; }
iframe { position: absolute; top: 0; left: 0; width: 1920px; height: 1080px; max-width: none; border: 0; transform-origin: 0 0; pointer-events: none; }
.veil { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; gap: 4px; padding: 24px; background: rgba(13, 17, 23, 0.72); color: var(--mute); font-size: 15px; }
.veil.predict { background: linear-gradient(180deg, rgba(13, 17, 23, 0.1), rgba(13, 17, 23, 0.85) 55%); place-content: end center; padding-bottom: 7%; cursor: default; }
.predict .q { margin: 6px 0 2px; font: 700 clamp(18px, 2.4vw, 26px) var(--display); color: var(--ink); }
.predict .hint { margin: 0 0 14px; }
.predict .btn { justify-self: center; }
.big { position: absolute; left: 50%; top: 50%; translate: -50% -50%; width: 68px; height: 68px; border-radius: 50%; border: 0; background: rgba(45, 212, 191, 0.92); color: #04201c; display: grid; place-items: center; cursor: pointer; opacity: 0; transition: opacity 0.2s, scale 0.2s var(--ease); }
.stage:hover .big, .big:focus-visible { opacity: 1; }
.big:hover { scale: 1.06; }
.controls { display: flex; align-items: center; gap: 6px; padding: 8px 10px; border-top: 1px solid var(--line); background: var(--panel); flex-wrap: wrap; }
.controls.off { opacity: 0.5; pointer-events: none; }
.ctl { width: 36px; height: 36px; display: grid; place-items: center; border: 0; border-radius: 8px; background: none; color: var(--ink); cursor: pointer; }
.ctl:hover:not(:disabled) { background: var(--panel-2); }
.ctl:disabled { color: var(--faint); cursor: default; }
.track { position: relative; flex: 1 1 160px; height: 36px; display: flex; align-items: center; }
.track input { width: 100%; accent-color: var(--l); margin: 0; cursor: pointer; }
.tick { position: absolute; top: 6px; width: 2px; height: 6px; margin-left: -1px; border-radius: 1px; background: var(--line); pointer-events: none; }
.tick.on { background: var(--l); }
.readout { font-size: 12px; color: var(--mute); min-width: 110px; text-align: right; }
.rates { display: flex; gap: 2px; }
.rate { border: 0; background: none; color: var(--mute); padding: 6px 7px; border-radius: 6px; font-size: 12px; cursor: pointer; }
.rate.on { color: var(--l); background: var(--l-soft); }
@media (max-width: 560px) { .readout { min-width: 0; } .rates { width: 100%; justify-content: flex-end; } }
</style>
