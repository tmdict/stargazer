<script lang="ts">
// A tab's secondary tab: one of the lists inside it, one open at a time.
export interface SecondaryTab {
  key: string
  label: string
  // The address of a page: the tab is a link to it.
  to?: string
}
</script>

<script setup lang="ts">
/* The secondary tabs of the open tab: a row straight under the main tabs, as tall
   as theirs and outside the part that scrolls. In a wide layout the first label
   starts a small step after the first main tab's label, whose start TabList keeps
   the same at every width. On a phone the tabs share the row evenly. */

import { RouterLink } from 'vue-router'

import { openTabOnKey } from '@/utils/keyboard'

const { tabs, label, panelId } = defineProps<{
  tabs: SecondaryTab[]
  // The open tab's label, which names this list for assistive tech.
  label: string
  // The pane the tabs switch (aria-controls).
  panelId?: string
}>()

const active = defineModel<string>({ required: true })

const onKeydown = (event: KeyboardEvent): void =>
  openTabOnKey(
    event,
    tabs.filter((tab) => !tab.to).map((tab) => tab.key),
    (key) => (active.value = key),
  )
</script>

<template>
  <div
    class="tab-secondary"
    :role="tabs.every((tab) => tab.to) ? 'group' : 'tablist'"
    :aria-label="label"
    @keydown="onKeydown"
  >
    <template v-for="tab in tabs" :key="tab.key">
      <RouterLink
        v-if="tab.to"
        :to="tab.to"
        :class="['tab-secondary-btn', { active: active === tab.key }]"
      >
        <span class="tab-secondary-label" :data-label="tab.label">{{ tab.label }}</span>
      </RouterLink>
      <button
        v-else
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
    </template>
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
  text-decoration: none;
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
  .tab-secondary {
    gap: 0;
    padding: 0;
  }

  /* The chips of five tabs are wider than a phone with their full inset. */
  .tab-secondary:has(> :nth-child(5)) {
    --chip-inset: min(12px, 2vw);
  }

  .tab-secondary-btn {
    flex: 1 1 0;
    min-width: max-content;
  }
}
</style>
