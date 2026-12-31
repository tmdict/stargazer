<script setup lang="ts">
/* The info mark at a board's top left corner while a mode's list gives its map
   an effect, whose name and sentence it shows as an info tooltip (useInfoTip). */

import { computed, watch } from 'vue'

import HighlightedText from '@/components/ui/HighlightedText.vue'
import IconInfoOutline from '@/components/ui/IconInfoOutline.vue'
import TooltipCard from '@/components/ui/TooltipCard.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import { useGridContext } from '@/composables/useGridContext'
import { useInfoTip } from '@/composables/useInfoTip'
import { mapEffectText } from '@/lib/mapEffects'
import { useI18nStore } from '@/stores/i18n'

defineProps<{ onDark?: boolean }>()

const context = useGridContext()
const i18n = useI18nStore()
const { anchor, hoverOpen, hoverClose, toggle, close } = useInfoTip()

const effect = computed(() =>
  context.mapEffect === undefined
    ? undefined
    : mapEffectText(context.mapEffect, i18n.currentLocale),
)

// A mark that goes while its tooltip is open gets no mouseleave, and the tooltip
// would come back with the next effect, at the mark that is gone.
watch(() => context.mapEffect, close)
</script>

<template>
  <template v-if="effect">
    <button
      type="button"
      class="map-effect capture-exclude"
      :data-theme="onDark ? 'dark' : undefined"
      :aria-label="effect.name"
      @mouseenter="hoverOpen"
      @mouseleave="hoverClose"
      @focus="hoverOpen"
      @blur="hoverClose"
      @click="toggle"
    >
      <IconInfoOutline />
    </button>
    <TooltipPopup v-if="anchor" :target-element="anchor" max-width="320px">
      <template #content>
        <TooltipCard :name="effect.name"><HighlightedText :text="effect.text" /></TooltipCard>
      </template>
    </TooltipPopup>
  </template>
</template>

<style scoped>
.map-effect {
  position: absolute;
  top: 4px;
  left: 4px;
  z-index: 1;
  display: flex;
  padding: 4px;
  border: 0;
  background: none;
  color: var(--color-text-primary);
  cursor: help;
}

.map-effect:hover,
.map-effect:focus-visible {
  color: var(--color-primary);
}
</style>
