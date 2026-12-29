<script setup lang="ts">
/* A guide page's heading, on the page background above its panels: the title, with a
   mark after it (`mark`), and one line beside it. */

defineProps<{ title: string }>()
</script>

<template>
  <header class="guide-head page-text" data-theme="dark">
    <h1 class="reading-title">{{ title }}<slot name="mark" /></h1>
    <p v-if="$slots.default"><slot /></p>
  </header>
</template>

<style scoped>
.guide-head {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 12px;
}

.guide-head p {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--color-text-secondary);
}
</style>
