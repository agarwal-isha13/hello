<script setup lang="ts">
function printPage() {
  // open every collapsed doubt / answer so it appears on paper
  document.querySelectorAll('details').forEach(d => d.setAttribute('open', ''))
  setTimeout(() => window.print(), 300)
}
</script>

<template>
  <div class="print-bar">
    <button type="button" @click="printPage">🖨 Print this page</button>
  </div>
</template>

<style scoped>
.print-bar { display: flex; justify-content: flex-end; margin-bottom: 8px; }
button {
  height: 36px; padding: 0 14px; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer;
  border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg-soft); color: var(--vp-c-text-1);
}
button:hover { border-color: var(--vp-c-brand-1); }
@media print { .print-bar { display: none; } }
</style>
