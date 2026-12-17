<script setup lang="ts">
/* The Drive button: one press syncs saved teams and rosters with Google Drive
   wherever it shows, and while not connected it opens the Data popup's Drive
   card instead. A dot means a press is needed for the library the button sits
   beside. Beside Import and Export it is the icon alone, so its hover note is
   what names it. */

import IconGoogleDrive from '@/components/ui/IconGoogleDrive.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import { useDriveSync, type LibraryKey } from '@/composables/useDriveSync'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import { useI18nStore } from '@/stores/i18n'

const { labelled = false } = defineProps<{ library: LibraryKey; labelled?: boolean }>()

const i18n = useI18nStore()
const { syncing, needsPress, tip, press, prepare } = useDriveSync()
const { anchor: tipEl, onMouseEnter: showTip, onMouseLeave: hideTip } = useHoverTooltip()

const onPress = (): void => {
  hideTip()
  press()
}
</script>

<template>
  <button
    type="button"
    class="control-btn compact secondary drive-btn"
    :class="{ 'drive-btn-bare': !labelled }"
    :aria-label="tip"
    :aria-busy="syncing"
    @pointerdown="prepare()"
    @click="onPress"
    @mouseenter="showTip"
    @mouseleave="hideTip"
  >
    <IconGoogleDrive :size="14" class="btn-icon" />
    <span v-if="labelled" class="btn-text">{{ i18n.t('app.sync') }}</span>
    <span v-if="needsPress[library]" class="drive-dot drive-btn-dot" />
  </button>
  <TooltipPopup v-if="tipEl" :target-element="tipEl">
    <template #content>{{ tip }}</template>
  </TooltipPopup>
</template>

<style scoped>
.drive-btn {
  position: relative;
}

.drive-btn-dot {
  position: absolute;
  top: -4px;
  right: -4px;
}

.drive-btn[aria-busy='true'] .btn-icon {
  animation: drive-pulse 1s ease-in-out infinite;
}

@keyframes drive-pulse {
  50% {
    opacity: 0.35;
  }
}

@media (min-width: 769px) {
  .drive-btn-bare {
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
