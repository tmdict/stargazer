<script setup lang="ts">
/* Example boards that belong together: a centred row that wraps. Three boards
   share a line, two where three would get too small, one where two would. A
   board keeps its drawn size where its share of the line allows, and shrinks
   to that share where it does not. A row with fewer boards than a line holds
   shares the line among the boards it has. */

import { SNIPPET_BOX } from './snippetBoard'
</script>

<template>
  <div class="grid-snippet-row" :style="{ '--board-base': `${SNIPPET_BOX.width}px` }">
    <slot />
  </div>
</template>

<style scoped>
.grid-snippet-row {
  --board-gap: var(--spacing-md);
  --row-boards: 3;
  container-type: inline-size;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--spacing-lg) var(--board-gap);
  max-width: calc(3 * var(--board-base) + 2 * var(--board-gap));
  margin: var(--spacing-lg) auto;
}

.grid-snippet-row:not(:has(> :nth-child(3))) {
  --row-boards: 2;
}

.grid-snippet-row:not(:has(> :nth-child(2))) {
  --row-boards: 1;
}

.grid-snippet-row :deep(.grid-snippet) {
  --per-line: 3;
  --shares: min(var(--per-line), var(--row-boards));
  flex: none;
  width: min(var(--board-width), (100% - (var(--shares) - 1) * var(--board-gap)) / var(--shares));
  margin: 0;
}

@container (width < 520px) {
  .grid-snippet-row :deep(.grid-snippet) {
    --per-line: 2;
  }
}

@container (width < 300px) {
  .grid-snippet-row :deep(.grid-snippet) {
    --per-line: 1;
  }
}
</style>
