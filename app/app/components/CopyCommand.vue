<script setup lang="ts">
const props = defineProps<{ text: string }>()
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
async function copy() {
  try {
    await navigator.clipboard.writeText(props.text)
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied.value = false), 1400)
  } catch { /* clipboard blocked: the command is still visible to select */ }
}
</script>

<template>
  <button type="button" class="cmd" :aria-label="`Copy ${text}`" @click="copy">
    <span class="mono">{{ text }}</span>
    <span class="state mono" aria-live="polite">{{ copied ? 'copied' : 'copy' }}</span>
  </button>
</template>

<style scoped>
.cmd {
  display: inline-flex; align-items: center; gap: 12px; min-height: 40px; padding: 8px 12px; cursor: pointer;
  background: var(--ground); border: 1px solid var(--line); border-radius: 10px; font-size: 14px; transition: border-color 0.2s;
}
.cmd:hover { border-color: var(--l); }
.state { font-size: 11px; color: var(--mute); text-transform: uppercase; letter-spacing: 0.08em; }
</style>
