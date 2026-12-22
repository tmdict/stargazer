<script setup lang="ts">
/* The Import control in the action row: icon only and smaller than its
   neighbours, since reading match screenshots is a niche action. Opens the
   import modal (loaded on first use, so the Teams chunk stays small) and
   passes the finished plan upward. */

import { ref } from 'vue'

import ControlButton from '@/components/ui/ControlButton.vue'
import IconImagePlus from '@/components/ui/IconImagePlus.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import type { TeamModeKey, VariantMatch } from '@/lib/teams/modes'
import type { TeamImportPlan } from '@/lib/teams/teamImport'
import { useI18nStore } from '@/stores/i18n'
import { defineLazyComponent } from '@/utils/lazyComponent'

const TeamImportModal = defineLazyComponent(() => import('@/components/modals/TeamImportModal.vue'))

defineProps<{ activeMode: TeamModeKey; variant: VariantMatch }>()

const emit = defineEmits<{
  importMatch: [plan: TeamImportPlan, name: string]
}>()

const i18n = useI18nStore()
const open = ref(false)
// Mounted on first use and kept, so the modal's leave transition plays.
const mounted = ref(false)
const {
  anchor: tipTarget,
  showTooltip,
  onMouseEnter: showTip,
  onMouseLeave: hideTip,
} = useHoverTooltip()

const openModal = (): void => {
  hideTip()
  mounted.value = true
  open.value = true
}

const handleImport = (plan: TeamImportPlan, name: string): void => {
  open.value = false
  emit('importMatch', plan, name)
}
</script>

<template>
  <ControlButton
    class="import-btn"
    variant="secondary"
    icon-only
    :label="i18n.t('app.import-title')"
    @click="openModal"
    @mouseenter="showTip($event)"
    @mouseleave="hideTip"
  >
    <template #icon><IconImagePlus :size="16" class="btn-icon" /></template>
  </ControlButton>
  <TeamImportModal
    v-if="mounted"
    :show="open"
    :active-mode
    :variant
    @close="open = false"
    @import-match="handleImport"
  />
  <TooltipPopup v-if="showTooltip && tipTarget" :target-element="tipTarget">
    <template #content>{{ i18n.t('app.import-title') }}</template>
  </TooltipPopup>
</template>

<style scoped>
.import-btn.control-btn {
  padding: 0;
  width: var(--control-height);
  justify-content: center;
  opacity: 0.75;
}

.import-btn.control-btn:hover,
.import-btn.control-btn:focus-visible {
  opacity: 1;
}
</style>
