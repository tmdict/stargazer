<script setup lang="ts">
/* The Drive button: one press syncs saved teams and rosters with Google Drive
   wherever it shows, and while not connected it opens the Data popup's Drive
   card instead. A dot means a press is needed for the library the button sits
   beside. It is the icon alone, so its hover note is what names it; as a row
   of a phone's "more" menu it is named `Google Drive`. */

import { watch } from 'vue'

import ControlButton from '@/components/ui/ControlButton.vue'
import IconGoogleDrive from '@/components/ui/IconGoogleDrive.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import { useDriveSync, type LibraryKey } from '@/composables/useDriveSync'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import { useI18nStore } from '@/stores/i18n'

defineProps<{ library: LibraryKey }>()

const i18n = useI18nStore()
const { account, syncing, needsPress, tip, press, prepare } = useDriveSync()
const { anchor: tipEl, onMouseEnter: showTip, onMouseLeave: hideTip } = useHoverTooltip()

// Again when another tab connects while the button shows.
watch(account, () => prepare(), { immediate: true })

const onPress = (): void => {
  hideTip()
  press()
}
</script>

<template>
  <ControlButton
    class="drive-btn"
    variant="secondary"
    compact
    icon-only
    :label="i18n.t('app.google-drive')"
    :dot="needsPress[library]"
    :aria-label="tip"
    :aria-busy="syncing"
    @click="onPress"
    @mouseenter="showTip"
    @mouseleave="hideTip"
  >
    <template #icon><IconGoogleDrive :size="14" class="btn-icon" /></template>
  </ControlButton>
  <TooltipPopup v-if="tipEl" :target-element="tipEl">
    <template #content>{{ tip }}</template>
  </TooltipPopup>
</template>

<style scoped>
.drive-btn[aria-busy='true'] .btn-icon {
  animation: drive-pulse 1s ease-in-out infinite;
}

@keyframes drive-pulse {
  50% {
    opacity: 0.35;
  }
}

@media (min-width: 769px) {
  .drive-btn {
    width: var(--control-height-compact);
    padding: 0;
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .drive-btn[aria-busy='true'] .btn-icon {
    animation: none;
    opacity: 0.5;
  }
}
</style>
