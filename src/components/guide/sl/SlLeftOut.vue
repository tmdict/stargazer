<script setup lang="ts">
/* How many owned heroes a Generate's rules left out, and the lowest paragon
   it ran with, as one sentence. */

import UpgradeIconText from '@/components/ui/UpgradeIconText.vue'
import { useI18nStore } from '@/stores/i18n'

defineProps<{ count: number; paragon: number }>()

const i18n = useI18nStore()
</script>

<template>
  <UpgradeIconText
    v-if="count"
    :text="
      i18n.t(count === 1 ? 'app.sl-left-out-one' : 'app.sl-left-out', { count, level: paragon })
    "
  />
</template>
