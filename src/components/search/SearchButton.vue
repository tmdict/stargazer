<script setup lang="ts">
/* Opens the site's search from beside a list's filters. */

import ControlButton from '@/components/ui/ControlButton.vue'
import IconSearch from '@/components/ui/IconSearch.vue'
import { useSearchOverlay } from '@/composables/useSearchOverlay'
import { useI18nStore } from '@/stores/i18n'

const { open } = useSearchOverlay()
const i18n = useI18nStore()
</script>

<template>
  <ControlButton
    wide-class="pill-btn"
    :label="i18n.t('app.search-label')"
    aria-haspopup="dialog"
    @click="open"
  >
    <template #icon><IconSearch :size="15" class="btn-icon" /></template>
  </ControlButton>
</template>
