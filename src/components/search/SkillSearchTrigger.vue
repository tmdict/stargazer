<script setup lang="ts">
import IconSearch from '@/components/ui/IconSearch.vue'
import { useSearchOverlay } from '@/composables/useSearchOverlay'
import { useI18nStore } from '@/stores/i18n'

// Opens the overlay in select mode, which hands the chosen slug to `select`
// instead of navigating. A list whose search only navigates has a SearchButton.
const { select } = defineProps<{
  select: (slug: string) => void
}>()

const { openSelect } = useSearchOverlay()
const i18n = useI18nStore()
</script>

<template>
  <button type="button" class="search-trigger" aria-haspopup="dialog" @click="openSelect(select)">
    <IconSearch :size="17" class="trigger-icon" />
    <span class="trigger-label">{{ i18n.t('app.search-placeholder') }}</span>
  </button>
</template>

<style scoped>
.search-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 640px;
  padding: 0.45rem 0.9rem;
  font: inherit;
  font-size: 1rem;
  color: var(--color-text-secondary);
  background: var(--color-bg-raised);
  border: 1px solid var(--color-border-primary);
  border-radius: 10px;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.03);
  cursor: pointer;
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.search-trigger:hover {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-small);
}

.search-trigger:focus-visible {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-tint);
}

.trigger-icon {
  flex-shrink: 0;
  color: #a09a8c;
}

.trigger-label {
  flex: 1;
  text-align: left;
  opacity: 0.75;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
