<script setup lang="ts">
/* The row above a hero picker's filters that holds its search trigger (the
   Arena and Teams picker, the skill pages' hero list), or on a phone the wide
   control of the page's first row (PageControls). */

import PageControlsItem from './PageControlsItem.vue'
</script>

<template>
  <div class="picker-search-row wide-controls">
    <PageControlsItem place="top" grow><slot /></PageControlsItem>
  </div>
</template>

<style scoped>
.picker-search-row {
  display: flex;
}

@media (min-width: 769px) {
  .picker-search-row {
    padding-right: var(--picker-scrollbar-inset);
  }
}
</style>
