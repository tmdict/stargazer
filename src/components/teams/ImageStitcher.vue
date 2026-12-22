<script setup lang="ts">
import { computed } from 'vue'

import StitchPreview from './StitchPreview.vue'
import StitchSettings from './StitchSettings.vue'
import StitchThumbnailList from './StitchThumbnailList.vue'
import ImageDropZone from '@/components/ui/ImageDropZone.vue'
import PageControls from '@/components/ui/PageControls.vue'
import { useImageStitch } from '@/composables/useImageStitch'
import { usePasteImages } from '@/composables/usePasteImages'
import { useToast } from '@/composables/useToast'
import { useI18nStore } from '@/stores/i18n'

const {
  images,
  settings,
  dimensions,
  exceedsCanvasLimit,
  addFiles,
  removeImage,
  reorder,
  clear,
  render,
} = useImageStitch()

// The Stitcher stays mounted behind the Teams tab, so window-level pastes
// belong to it only while its tab shows.
const { pasteActive = true } = defineProps<{ pasteActive?: boolean }>()

const { error } = useToast()
const i18n = useI18nStore()

const hasImages = computed(() => images.value.length > 0)

// Re-stitches whenever the list or settings change (render reads both).
const previewCanvas = computed(() => render())

const handleAdd = async (files: File[]) => {
  const added = await addFiles(files)
  if (added === 0) error(i18n.t('app.no-valid-images'))
}

usePasteImages(
  () => pasteActive,
  (files) => void handleAdd(files),
)
</script>

<template>
  <div class="stitcher">
    <PageControls>
      <StitchSettings
        v-model:direction="settings.direction"
        v-model:gap="settings.gap"
        v-model:background="settings.background"
        v-model:fit="settings.fit"
      />

      <ImageDropZone :compact="hasImages" @add="handleAdd" />

      <StitchThumbnailList v-if="hasImages" :images @remove="removeImage" @reorder="reorder" />

      <StitchPreview
        v-if="hasImages"
        :canvas="previewCanvas"
        :dimensions
        :oversized="exceedsCanvasLimit"
        @clear="clear"
      />
    </PageControls>
  </div>
</template>

<style scoped>
.stitcher {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
  width: 100%;
}

@media (max-width: 768px) {
  .stitcher {
    /* The page's bottom sheet is away while this tab shows. */
    --bar-offset: 0px;
    --controls-inset: var(--phone-control-edge);
    gap: var(--spacing-md);
    padding: 0 var(--controls-inset);
  }
}
</style>
