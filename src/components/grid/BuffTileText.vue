<script setup lang="ts">
/* A buff's name and sentence. */

import HighlightedText from '@/components/ui/HighlightedText.vue'
import { useI18nStore } from '@/stores/i18n'

defineProps<{ buff: string }>()

const i18n = useI18nStore()
</script>

<template>
  <div class="buff-tile-part">
    <div class="buff-tile-heading">{{ i18n.t(`app.${buff}`) }}</div>
    <HighlightedText :text="i18n.t(`buff.${buff}`)" />
  </div>
</template>

<style scoped>
.buff-tile-part {
  margin-top: 12px;
}

.buff-tile-heading {
  font-weight: 600;
}
</style>
