<script setup lang="ts" generic="T extends string">
/* The groups the search's results come from, each with its number of results,
   as one choice. The search field keeps the focus and its keys drive the row,
   so `focused` says when they do. */

import { nextTick, useTemplateRef, watch } from 'vue'

const { filters, focused } = defineProps<{
  id: string
  label: string
  filters: readonly { key: T; label: string; count: number }[]
  focused: boolean
}>()

const picked = defineModel<T>({ required: true })

// On a phone the row is wider than the screen, and the pick can lie past it.
const row = useTemplateRef('row')
watch([picked, () => filters.length], () => {
  void nextTick(() =>
    row.value
      ?.querySelector('[aria-checked="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center' }),
  )
})
</script>

<template>
  <div :id ref="row" class="filter-row" role="radiogroup" :aria-label="label">
    <button
      v-for="filter in filters"
      :id="`${id}-${filter.key}`"
      :key="filter.key"
      type="button"
      role="radio"
      tabindex="-1"
      class="filter"
      :class="{ focused: focused && filter.key === picked }"
      :aria-checked="filter.key === picked"
      @click="picked = filter.key"
    >
      {{ filter.label }} <span class="count">{{ filter.count }}</span>
    </button>
  </div>
</template>

<style scoped>
.filter-row {
  display: flex;
  flex: none;
  gap: 6px;
  padding: 9px 14px;
  border-bottom: 1px solid #33373f;
  overflow-x: auto;
  scrollbar-width: none;
}

.filter-row::-webkit-scrollbar {
  display: none;
}

.filter {
  flex: none;
  padding: 5px 11px;
  border: 1px solid #3f444d;
  border-radius: 999px;
  background: none;
  color: #b8bdc6;
  font: inherit;
  font-size: 0.78rem;
  cursor: pointer;
}

@media (hover: hover) {
  .filter:hover {
    border-color: #6b7079;
    color: #fff;
  }
}

.filter[aria-checked='true'] {
  background: var(--color-accent-active);
  border-color: var(--color-accent-active);
  color: #fff;
}

.filter.focused {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.count {
  opacity: 0.7;
  font-size: 0.68rem;
}

@media (max-width: 768px) {
  .filter {
    padding: 8px 13px;
  }
}
</style>
