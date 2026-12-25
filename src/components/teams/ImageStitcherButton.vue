<script setup lang="ts">
/* The Image Stitcher in a phone's "more" menu, opened in a window. A wide
   layout has it as a tab of the page instead (TeamsView), and draws no button,
   but keeps a window that is open when a phone is turned. */

import { ref } from 'vue'

import ImageStitcher from './ImageStitcher.vue'
import BaseModal from '@/components/modals/BaseModal.vue'
import DropdownRow from '@/components/ui/DropdownRow.vue'
import { useControlPlace } from '@/composables/usePageControls'
import { useI18nStore } from '@/stores/i18n'

const i18n = useI18nStore()
const place = useControlPlace()
const open = ref(false)
</script>

<template>
  <DropdownRow v-if="place" :label="i18n.t('app.image-stitcher')" @click="open = true" />
  <BaseModal :show="open" :label="i18n.t('app.image-stitcher')" top-anchor @close="open = false">
    <h1>{{ i18n.t('app.image-stitcher') }}</h1>
    <div class="stitcher-window dark-content" data-theme="dark">
      <ImageStitcher />
    </div>
  </BaseModal>
</template>

<style scoped>
/* The window scrolls inside its overlay's padding, which would hold the bar
   above the bottom edge with the picture showing under it. */
.stitcher-window :deep([data-page-bar]) {
  bottom: calc(-1 * var(--overlay-pad));
}
</style>
