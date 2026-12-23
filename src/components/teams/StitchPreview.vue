<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

import ClearButton from '@/components/ui/ClearButton.vue'
import ControlButton from '@/components/ui/ControlButton.vue'
import IconCopy from '@/components/ui/IconCopy.vue'
import IconDownload from '@/components/ui/IconDownload.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import { useImageExportActions } from '@/composables/useImageExportActions'
import { useI18nStore } from '@/stores/i18n'
import { canvasToBlob } from '@/utils/image'

const props = defineProps<{
  canvas: HTMLCanvasElement | null
  dimensions: { width: number; height: number } | null
  oversized: boolean
}>()

const emit = defineEmits<{
  clear: []
}>()

const i18n = useI18nStore()

// Holds the canvas alone: mounting one replaces whatever is in here.
const canvasSlot = ref<HTMLElement>()

// Mount the full-resolution canvas; CSS scales it to fit the box. Mount on first
// render (the template ref isn't set yet when a watcher's initial run fires) and
// on every subsequent canvas update.
const mountCanvas = (canvas: HTMLCanvasElement | null) => {
  canvas?.classList.add('preview-canvas')
  canvasSlot.value?.replaceChildren(...(canvas ? [canvas] : []))
}

onMounted(() => mountCanvas(props.canvas))
watch(() => props.canvas, mountCanvas, { flush: 'post' })

const { copyImage, downloadImage } = useImageExportActions()

const stitchedBlob = (): Promise<Blob> =>
  props.canvas ? canvasToBlob(props.canvas) : Promise.reject(new Error('No stitched canvas'))

const copy = () => copyImage(stitchedBlob())
const download = () => downloadImage(stitchedBlob(), 'teams')
</script>

<template>
  <div class="preview">
    <div v-if="oversized" class="preview-warning">
      {{
        i18n.t('app.stitch-oversized', {
          width: dimensions?.width ?? 0,
          height: dimensions?.height ?? 0,
        })
      }}
    </div>
    <div v-else class="preview-box">
      <div ref="canvasSlot" class="canvas-slot" />
      <span v-if="dimensions" class="dim-badge"
        >{{ dimensions.width }} × {{ dimensions.height }}</span
      >
    </div>

    <div class="actions wide-controls">
      <PageControlsItem place="bar">
        <ControlButton
          wide-class="action-btn"
          solid
          text
          :label="i18n.t('app.copy')"
          :disabled="!canvas"
          :title="i18n.t('app.copy')"
          @click="copy"
        >
          <template #icon><IconCopy :size="14" class="btn-icon" /></template>
        </ControlButton>
        <ControlButton
          wide-class="action-btn"
          solid
          text
          :label="i18n.t('app.download')"
          :disabled="!canvas"
          :title="i18n.t('app.download')"
          @click="download"
        >
          <template #icon><IconDownload :size="14" class="btn-icon" /></template>
        </ControlButton>
      </PageControlsItem>
      <PageControlsItem place="danger"><ClearButton @click="emit('clear')" /></PageControlsItem>
    </div>
  </div>
</template>

<style scoped>
.preview {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.preview-box {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  --checker: color-mix(in srgb, var(--color-contrast) 6.67%, transparent);
  background: var(--color-bg-subtle);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-medium);
  padding: var(--spacing-md);
  min-height: 160px;
  background-image:
    linear-gradient(45deg, var(--checker) 25%, transparent 25%),
    linear-gradient(-45deg, var(--checker) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, var(--checker) 75%),
    linear-gradient(-45deg, transparent 75%, var(--checker) 75%);
  background-size: 16px 16px;
  background-position:
    0 0,
    0 8px,
    8px -8px,
    -8px 0;
}

.canvas-slot {
  display: contents;
}

.preview-box :deep(.preview-canvas) {
  max-width: 100%;
  max-height: 60vh;
  height: auto;
  object-fit: contain;
  box-shadow: var(--shadow-small);
}

.dim-badge {
  position: absolute;
  bottom: 6px;
  right: 8px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  font-size: 0.72rem;
  padding: 1px 6px;
  border-radius: var(--radius-small);
}

.preview-warning {
  background: var(--color-warning-bg);
  border: 1px solid var(--color-warning);
  border-radius: var(--radius-medium);
  color: var(--color-text-primary);
  padding: var(--spacing-md);
  text-align: center;
  font-size: 0.9rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: var(--spacing-lg);
}

.action-btn {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  background: var(--color-primary);
  color: #fff;
  border: 2px solid var(--color-primary);
  border-radius: var(--radius-medium);
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  min-height: 36px;
  transition: all var(--transition-fast);
}

.action-btn:hover:not(:disabled) {
  background: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.action-btn:active:not(:disabled) {
  transform: scale(0.95);
}

.action-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn-icon {
  flex-shrink: 0;
}
</style>
