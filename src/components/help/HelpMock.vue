<script setup lang="ts">
/* One screen in a Help picture. Its controls sit in PageControlsItems, as on
   the page it shows, so on a phone it has a phone's rows. */

import PageControls from '@/components/ui/PageControls.vue'

defineProps<{ caption?: string; glass?: boolean }>()
</script>

<template>
  <div class="help-mock" :class="{ 'glass-panel': glass }">
    <div v-if="caption" class="help-mock-cap">{{ caption }}</div>
    <PageControls><slot /></PageControls>
  </div>
</template>

<style scoped>
.help-mock {
  zoom: 0.8;
  flex: 1;
  min-width: 0;
  --help-mock-pad: 12px;
  --controls-inset: var(--help-mock-pad);
  --phone-control-edge: var(--help-mock-pad);
  align-self: stretch;
  padding: var(--help-mock-pad);
  color: var(--color-text-primary);
}

.help-mock:not(.glass-panel) {
  background: var(--color-bg-primary);
  border-radius: var(--radius-medium);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.help-mock.glass-panel {
  color: var(--import-text);
}

.glass-panel .help-mock-cap {
  color: var(--import-text-dim);
}

.help-mock-cap {
  margin: 0 0 10px;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--color-text-secondary);
}

:slotted(.help-mock-bar) {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  margin-bottom: 12px;
}

:slotted(.help-mock-bar.centered) {
  justify-content: center;
  flex-wrap: wrap;
}

@media (min-width: 769px) {
  .help-mock :deep(.help-mock-bar .control-btn) {
    padding: var(--spacing-xs) 9px;
  }
}

/* A row that would scroll on the page is cut off at the picture's edge, and
   the bar stays in the picture. */
@media (max-width: 768px) {
  .help-mock {
    overflow: hidden;
  }

  .help-mock :deep(.phone-controls) {
    margin-bottom: 12px;
  }

  .help-mock :deep(.place.bar) {
    position: static;
    margin: 12px calc(-1 * var(--help-mock-pad)) calc(-1 * var(--help-mock-pad));
  }
}
</style>
