<script setup lang="ts">
/* An Honor Duel item by name, in running text or as a heading: its picture
   and its name in the site's language. Hovering shows its effect, and a click
   or a tap opens its details. */

import { computed } from 'vue'

import DuelItemDisc from './DuelItemDisc.vue'
import HonorDuelTooltip from './HonorDuelTooltip.vue'
import { useDuelText } from '@/composables/useDuelText'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import { useInspect } from '@/composables/useInspect'
import { useI18nStore } from '@/stores/i18n'
import { duelItemByName, duelItemName } from '@/utils/duelCatalog'
import { clickOnKey } from '@/utils/keyboard'

// The item's file name in src/data/hd/: an artifact's, switched off or not, or
// a piece of equipment's.
const { name, heading = false } = defineProps<{ name: string; heading?: boolean }>()

const i18n = useI18nStore()
const { inspect } = useInspect()
const { showTooltip, anchor, onMouseEnter, onMouseLeave } = useHoverTooltip()

const item = computed(() => duelItemByName(name))

const label = computed(() => (item.value ? duelItemName(item.value, i18n.currentLocale) : name))

const text = useDuelText(() => showTooltip.value)
const itemText = computed(() => {
  const held = item.value
  if (!held || !text.value) return undefined
  return held.kind === 'equipment'
    ? text.value.equipment[held.item.name]
    : text.value.artifacts[held.item.name]
})

const open = (): void => {
  onMouseLeave()
  if (item.value) void inspect({ kind: 'honorDuel', item: item.value })
}
</script>

<template>
  <span
    v-if="item"
    class="duel-item-name inspectable"
    :class="{ heading }"
    role="button"
    tabindex="0"
    @click="open"
    @keydown="clickOnKey"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <DuelItemDisc :item :size="heading ? 32 : 20" />{{ label }}</span
  >
  <span v-else>{{ label }}</span>
  <HonorDuelTooltip
    v-if="showTooltip && anchor && item"
    :item
    :target-element="anchor"
    :text="itemText"
  />
</template>

<style scoped>
.duel-item-name {
  font-weight: 600;
  cursor: pointer;
}

.duel-item-name:not(.heading) {
  --disc-ring: var(--disc-ring-dark);
  white-space: nowrap;
}

.duel-item-name.heading {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.duel-item-name:hover,
.duel-item-name:focus-visible {
  color: var(--color-accent);
}

.duel-item-name:not(.heading) :deep(.disc) {
  margin-right: 5px;
  vertical-align: -5px;
  box-shadow: 0 0 0 1px var(--disc-ring);
}
</style>
