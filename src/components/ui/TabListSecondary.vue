<script lang="ts">
// A tab's secondary tab: one of the lists inside it, one open at a time.
export interface SecondaryTab {
  key: string
  label: string
}
</script>

<script setup lang="ts">
/* The secondary tabs of the open tab: a row straight under the main tabs, or, in
   a view that fills a phone's bottom sheet, a dock along the sheet's bottom edge.
   Either way it sits outside the part that scrolls. On the row, the first
   label starts a small step after the first main tab's label, whose start
   TabList keeps the same at every width. */

import { openTabOnKey } from '@/utils/keyboard'

const {
  tabs,
  label,
  panelId,
  dock = false,
} = defineProps<{
  tabs: SecondaryTab[]
  // The open tab's label, which names this list for assistive tech.
  label: string
  // The pane the tabs switch (aria-controls).
  panelId?: string
  // On a narrow screen, sit at the host's bottom edge instead of under the main tabs.
  dock?: boolean
}>()

const active = defineModel<string>({ required: true })

const onKeydown = (event: KeyboardEvent): void =>
  openTabOnKey(
    event,
    tabs.map((tab) => tab.key),
    (key) => (active.value = key),
  )
</script>

<template>
  <!-- A press on the dock must not drag the sheet it sits in (useBottomSheet). -->
  <div
    class="tab-secondary"
    :class="{ dock }"
    role="tablist"
    :aria-label="label"
    :data-sheet-no-drag="dock ? '' : undefined"
    @keydown="onKeydown"
  >
    <button
      v-for="tab in tabs"
      :key="tab.key"
      type="button"
      role="tab"
      :aria-selected="active === tab.key"
      :tabindex="active === tab.key ? undefined : -1"
      :aria-controls="panelId"
      :class="['tab-secondary-btn', { active: active === tab.key }]"
      @click="active = tab.key"
    >
      <span class="tab-secondary-label" :data-label="tab.label">{{ tab.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.tab-secondary {
  --chip-inset: 12px;
  --label-step: var(--spacing-xs);
  display: flex;
  flex: none;
  align-items: stretch;
  gap: var(--spacing-sm);
  height: var(--tab-row-height);
  padding: 0
    calc(var(--tab-bar-inset) + var(--tab-label-inset) + var(--label-step) - var(--chip-inset));
  border-bottom: 1px solid var(--color-border-light);
  background: color-mix(in srgb, var(--color-bg-secondary) 22%, var(--color-bg-primary));
  font-size: var(--control-font-size);
  font-weight: var(--control-font-weight);
  line-height: 1.2;
}

.tab-secondary-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--color-text-secondary);
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
  transition: color var(--transition-fast);
}

.tab-secondary-btn:hover:not(.active) {
  color: var(--color-primary);
}

.tab-secondary-btn:hover:not(.active) .tab-secondary-label {
  background: var(--dropdown-row-hover);
}

.tab-secondary-btn:focus-visible {
  outline-offset: -2px;
}

.tab-secondary-btn.active {
  color: var(--tab-secondary-active-color);
  font-weight: 700;
}

.tab-secondary-label {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 var(--chip-inset);
  border-radius: var(--radius-large);
  transition: background var(--transition-fast);
}

.tab-secondary-label::after {
  content: attr(data-label);
  content: attr(data-label) / '';
  height: 0;
  overflow: hidden;
  font-weight: 700;
  visibility: hidden;
}

.active .tab-secondary-label {
  background: var(--tab-secondary-active-background);
}

@media (max-width: 768px) {
  .tab-secondary.dock {
    order: 1;
    gap: 0;
    height: 50px;
    padding: 0;
    border-top: 1px solid var(--color-border-primary);
    border-bottom: none;
    background: var(--color-bg-raised);
  }

  .dock .tab-secondary-btn {
    flex: 1 1 0;
    min-width: 0;
  }

  .dock .tab-secondary-label {
    height: auto;
    padding: 9px var(--spacing-lg);
  }
}
</style>
