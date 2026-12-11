<script setup lang="ts">
/* An Honor Duel item named in running text: its small picture and its name in
   the site's language. Hovering shows its effect, and a click or a tap opens
   its details. */

import { computed } from 'vue'

import DuelItemDisc from './DuelItemDisc.vue'
import HonorDuelTooltip from './HonorDuelTooltip.vue'
import { useDuelText } from '@/composables/useDuelText'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import { useInspect } from '@/composables/useInspect'
import type { HonorDuelItem } from '@/lib/types/honorDuel'
import { useI18nStore } from '@/stores/i18n'
import {
  duelArtifacts,
  duelEquipment,
  duelInactiveArtifacts,
  duelItemName,
} from '@/utils/duelCatalog'

// The item's file name in src/data/hd/: an artifact's, switched off or not, or
// a piece of equipment's.
const { name } = defineProps<{ name: string }>()

const i18n = useI18nStore()
const { inspect } = useInspect()
const { showTooltip, anchor, onMouseEnter, onMouseLeave } = useHoverTooltip()

const item = computed<HonorDuelItem | null>(() => {
  const artifact = [...duelArtifacts, ...duelInactiveArtifacts].find((one) => one.name === name)
  if (artifact) return { kind: 'artifact', item: artifact }
  const piece = duelEquipment.find((one) => one.name === name)
  return piece ? { kind: 'equipment', item: piece } : null
})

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
    role="button"
    tabindex="0"
    @click="open"
    @keydown.enter="open"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <DuelItemDisc :item :size="20" />{{ label }}</span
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
  --disc-ring: var(--disc-ring-dark);
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.duel-item-name:hover,
.duel-item-name:focus-visible {
  color: var(--color-accent);
}

.duel-item-name :deep(.disc) {
  margin-right: 5px;
  vertical-align: -5px;
  box-shadow: 0 0 0 1px var(--disc-ring);
}
</style>
