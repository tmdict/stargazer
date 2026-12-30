<script setup lang="ts">
import BuffTileText from './BuffTileText.vue'
import TooltipCard from '@/components/ui/TooltipCard.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import { useI18nStore } from '@/stores/i18n'

defineProps<{
  buffs: string[]
  targetElement: Element
  // The Map Editor shows the marks whatever Grid Info says, so its card leaves
  // the Grid Info hint out.
  editing?: boolean
}>()

const i18n = useI18nStore()
</script>

<template>
  <TooltipPopup :target-element>
    <template #content>
      <TooltipCard
        :name="i18n.t('app.buff-tile')"
        :hint="editing ? undefined : i18n.t('app.turn-off-buff-tiles')"
      >
        <BuffTileText v-for="buff in buffs" :key="buff" :buff />
      </TooltipCard>
    </template>
  </TooltipPopup>
</template>
