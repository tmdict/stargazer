<script setup lang="ts">
defineProps<{
  // The cells are ImportCellPlaced, each spacing its own row under its notes.
  notes?: boolean
}>()
</script>

<template>
  <div class="cells" :class="{ 'with-notes': notes }">
    <slot />
  </div>
</template>

<style scoped>
.cells {
  display: grid;
  grid-template-columns: var(--import-columns);
  gap: var(--spacing-sm);
}

.cells.with-notes {
  row-gap: 0;
  margin-bottom: calc(-1 * var(--spacing-sm));
}

@media (max-width: 720px) {
  .cells {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
