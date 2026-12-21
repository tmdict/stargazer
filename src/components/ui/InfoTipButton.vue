<script setup lang="ts">
/* A small info icon that shows a tooltip: on hover, on focus, and on a click
   or tap, which is the whole touch path (useInfoTip). The default slot is the
   tooltip's content. */

import IconInfo from './IconInfo.vue'
import TooltipPopup from './TooltipPopup.vue'
import { useInfoTip } from '@/composables/useInfoTip'

defineProps<{ label: string }>()

const { anchor, hoverOpen, hoverClose, toggle } = useInfoTip()
</script>

<template>
  <button
    type="button"
    class="info-tip"
    :aria-label="label"
    @mouseenter="hoverOpen"
    @mouseleave="hoverClose"
    @focus="hoverOpen"
    @blur="hoverClose"
    @click="toggle"
  >
    <IconInfo :size="15" />
  </button>
  <TooltipPopup v-if="anchor" :target-element="anchor" max-width="320px">
    <template #content><slot /></template>
  </TooltipPopup>
</template>

<style scoped>
.info-tip {
  display: inline-flex;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-text-secondary);
  opacity: 0.6;
  cursor: help;
}

.info-tip:hover,
.info-tip:focus-visible {
  opacity: 1;
  color: var(--color-primary);
}
</style>
