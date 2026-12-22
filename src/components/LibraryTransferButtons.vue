<script setup lang="ts">
/* The Import and Export buttons of a saved library's backup file (saved teams,
   rosters), with the file picker and their tooltips, followed by the Drive
   button, the other way to keep a library safe. On a phone (PageControls) the
   files are in the "more" menu and the Drive button goes to `drivePlace`. */

import { ref } from 'vue'

import DriveSyncButton from '@/components/DriveSyncButton.vue'
import ControlButton from '@/components/ui/ControlButton.vue'
import IconDownload from '@/components/ui/IconDownload.vue'
import IconUpload from '@/components/ui/IconUpload.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import type { LibraryKey } from '@/composables/useDriveSync'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import { useI18nStore } from '@/stores/i18n'

const { exportLabel, drivePlace = 'top' } = defineProps<{
  library: LibraryKey
  importTip: string
  exportTip: string
  canExport: boolean
  exportLabel?: string
  drivePlace?: 'top' | 'more'
}>()

const emit = defineEmits<{ export: []; file: [event: Event] }>()

const i18n = useI18nStore()
const fileInput = ref<HTMLInputElement>()

const {
  anchor: tipEl,
  payload: tip,
  onMouseEnter: showTip,
  onMouseLeave: hideTip,
} = useHoverTooltip<string>()
</script>

<template>
  <PageControlsItem place="more">
    <ControlButton
      variant="secondary"
      compact
      :label="i18n.t('app.import')"
      @click="fileInput?.click()"
      @mouseenter="showTip($event, importTip)"
      @mouseleave="hideTip"
    >
      <template #icon><IconUpload :size="13" class="btn-icon" /></template>
    </ControlButton>
    <ControlButton
      v-if="canExport"
      variant="secondary"
      compact
      :label="exportLabel ?? i18n.t('app.export')"
      @click="emit('export')"
      @mouseenter="showTip($event, exportTip)"
      @mouseleave="hideTip"
    >
      <template #icon><IconDownload :size="13" class="btn-icon" /></template>
    </ControlButton>
  </PageControlsItem>
  <PageControlsItem :place="drivePlace"><DriveSyncButton :library /></PageControlsItem>
  <input
    ref="fileInput"
    type="file"
    accept="application/json,.json"
    class="file-input"
    @change="emit('file', $event)"
  />
  <TooltipPopup v-if="tip && tipEl" :target-element="tipEl">
    <template #content>{{ tip }}</template>
  </TooltipPopup>
</template>

<style scoped>
.file-input {
  display: none;
}
</style>
