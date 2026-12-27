<script setup lang="ts">
/* The row of tag chips that heads a list filtered by tag (useTagFilter). */

import FilterChip from './ui/FilterChip.vue'
import type { TagFilterChip } from '@/composables/useTagFilter'
import { useI18nStore } from '@/stores/i18n'

defineProps<{
  chips: readonly TagFilterChip[]
  picked: readonly string[]
}>()

const emit = defineEmits<{ toggle: [tag: string] }>()

const i18n = useI18nStore()
</script>

<template>
  <div v-if="chips.length" class="tag-chips">
    <span class="tag-chips-label">{{ i18n.t('app.filters') }}</span>
    <FilterChip
      v-for="chip in chips"
      :key="chip.tag"
      :label="chip.label"
      :count="chip.count"
      :active="picked.includes(chip.tag)"
      @click="emit('toggle', chip.tag)"
    />
  </div>
</template>

<style scoped>
.tag-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-sm);
  padding: 0 var(--spacing-lg) var(--spacing-md);
  border-bottom: 1px solid var(--color-border-light);
}

.tag-chips-label {
  margin-right: 4px;
  font-size: var(--chip-font-size);
  font-weight: 600;
  color: var(--color-text-secondary);
  opacity: 0.75;
}

@media (max-width: 768px) {
  .tag-chips {
    padding-top: var(--spacing-sm);
  }
}
</style>
