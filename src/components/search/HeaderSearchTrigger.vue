<script setup lang="ts">
import IconSearch from '@/components/ui/IconSearch.vue'
import { useSearchOverlay, useShortcutLabel } from '@/composables/useSearchOverlay'
import { useI18nStore } from '@/stores/i18n'

// Navigate flavor only: header search must never inherit a picker's select mode.
const { open } = useSearchOverlay()
const i18n = useI18nStore()
const shortcut = useShortcutLabel()
</script>

<template>
  <button
    type="button"
    class="header-search"
    aria-haspopup="dialog"
    :aria-label="i18n.t('app.skill-search-placeholder')"
    :title="i18n.t('app.skill-search-placeholder')"
    @click="open"
  >
    <IconSearch :size="15" class="search-icon" />
    <span class="search-label">{{ i18n.t('app.search-label') }}</span>
    <kbd class="search-kbd">{{ shortcut }}</kbd>
  </button>
</template>

<style scoped>
.header-search {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: var(--nav-pill-padding-block) 10px var(--nav-pill-padding-block) 9px;
  border: none;
  border-radius: var(--nav-pill-radius);
  background: var(--nav-pill-bg);
  color: #9ba3af;
  font: inherit;
  font-size: var(--nav-pill-font-size);
  font-weight: 600;
  letter-spacing: 0.02em;
  white-space: nowrap;
  cursor: pointer;
  transition:
    color 0.2s ease,
    background 0.2s ease;
}

.header-search:hover {
  background: var(--nav-pill-bg-hover);
  color: var(--color-header-gold);
}

.header-search:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--color-header-gold) 70%, transparent);
  outline-offset: 2px;
}

.search-icon {
  flex-shrink: 0;
}

.search-label {
  line-height: var(--nav-pill-line-height);
}

.search-kbd {
  min-width: 46px;
  text-align: center;
  font-family: inherit;
  font-size: 0.64rem;
  letter-spacing: 0.04em;
  color: #8a8f98;
  background: rgba(0, 0, 0, 0.35);
  border-radius: 4px;
  padding: 1px 6px;
}

.header-search:hover .search-kbd {
  color: #cbb46a;
}

@media (hover: none) {
  .search-kbd {
    display: none;
  }
}
</style>
