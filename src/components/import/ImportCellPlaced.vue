<script setup lang="ts">
/* A cell of an import review's grid with notes under its card, for a grid
   set to `notes`. It spans two of the grid's rows, the card's and the notes',
   so every card in a row takes that row's height whatever notes each has. */
</script>

<template>
  <div class="placed">
    <slot />
    <div class="notes"><slot name="notes" /></div>
  </div>
</template>

<style scoped>
.placed {
  display: grid;
  grid-row: span 2;
  grid-template-rows: subgrid;
  grid-template-columns: minmax(0, 1fr);
}

.notes {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: var(--spacing-sm);
}

.notes:not(:empty) {
  padding-top: 4px;
}
</style>
