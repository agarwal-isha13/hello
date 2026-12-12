<script setup lang="ts">
import { ref, onMounted } from 'vue'

const sizes = [
  { label: 'A', value: '1' },
  { label: 'A+', value: '1.15' },
  { label: 'A++', value: '1.32' },
]
const current = ref('1')

function apply(v: string) {
  current.value = v
  document.documentElement.style.setProperty('--study-scale', v)
  try { localStorage.setItem('study-font', v) } catch {}
}

onMounted(() => {
  let saved = '1'
  try { saved = localStorage.getItem('study-font') || '1' } catch {}
  apply(['1', '1.15', '1.32'].includes(saved) ? saved : '1')
})
</script>

<template>
  <div class="font-size" role="group" aria-label="Text size">
    <button
      v-for="s in sizes"
      :key="s.value"
      type="button"
      :aria-pressed="current === s.value"
      :title="`Text size ${s.label}`"
      @click="apply(s.value)"
    >{{ s.label }}</button>
  </div>
</template>

<style scoped>
.font-size { display: flex; gap: 4px; margin-left: 12px; }
button {
  min-width: 36px; height: 32px; padding: 0 8px; border-radius: 8px;
  border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1); font-weight: 700; font-size: 13px; cursor: pointer;
}
button[aria-pressed='true'] { background: var(--vp-c-brand-1); color: var(--vp-c-white); border-color: var(--vp-c-brand-1); }
</style>
