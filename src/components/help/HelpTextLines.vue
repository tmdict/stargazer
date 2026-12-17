<script setup lang="ts">
/* Grey bars that stand for lines of text in a picture. `widths` gives each
   line's width in percent. */

defineProps<{ widths: readonly number[] }>()
</script>

<template>
  <span class="help-text-lines">
    <i v-for="(width, i) in widths" :key="i" :style="{ width: `${width}%` }"></i>
  </span>
</template>

<style scoped>
.help-text-lines {
  display: grid;
  gap: 8px;
}

.help-text-lines i {
  height: 5px;
  border-radius: 3px;
  background: var(--color-text-secondary);
  opacity: 0.35;
}
</style>
