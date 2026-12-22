<script setup lang="ts">
/* Who Would Win?'s screenshot import: opens the import modal (loaded on first
   use, so the page's chunk stays small) and hands the five games it fills to
   the page. */

import { ref } from 'vue'

import ControlButton from '@/components/ui/ControlButton.vue'
import IconImagePlus from '@/components/ui/IconImagePlus.vue'
import type { WwwGame } from '@/lib/pvp/www/match'
import { useI18nStore } from '@/stores/i18n'
import { defineLazyComponent } from '@/utils/lazyComponent'

const WwwImportModal = defineLazyComponent(() => import('@/components/modals/WwwImportModal.vue'))

const emit = defineEmits<{ fill: [games: (WwwGame | null)[]] }>()

const i18n = useI18nStore()
const open = ref(false)
// Mounted on first use and kept, so the modal's leave transition plays.
const mounted = ref(false)

const openModal = (): void => {
  mounted.value = true
  open.value = true
}

const handleFill = (games: (WwwGame | null)[]): void => {
  open.value = false
  emit('fill', games)
}
</script>

<template>
  <ControlButton
    wide-class="solid-btn sl-action"
    variant="secondary"
    :label="i18n.t('app.www-import-button')"
    @click="openModal"
  >
    <template #icon><IconImagePlus :size="14" class="btn-icon" /></template>
  </ControlButton>
  <WwwImportModal v-if="mounted" :show="open" @close="open = false" @fill="handleFill" />
</template>
