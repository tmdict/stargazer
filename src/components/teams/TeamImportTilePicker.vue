<script setup lang="ts">
/* The unit picker an import review opens on a tile of its screenshot, or on
   a portrait standing there, placed in a positioned box around the drawn
   board. A portrait's reading the reviewer may confirm comes first. */

import { computed, onBeforeUnmount, onMounted, useTemplateRef } from 'vue'

import { useOverlay } from '@/composables/useOverlay'
import type { PickerItem, TilePicker } from '@/composables/useTilePlacing'
import { useUnitLabels } from '@/composables/useUnitLabels'
import { useI18nStore } from '@/stores/i18n'
import { holdFocus } from '@/utils/keyboard'

const { picker, clearLabel = 'app.import-clear-tile' } = defineProps<{
  picker: Pick<TilePicker, 'hexId' | 'left' | 'top' | 'opener'>
  items: { heroes: readonly PickerItem[]; extras: readonly PickerItem[] }
  pickedHere: number | null
  // The unit read for a portrait, to confirm as it is.
  confirm?: number
  // What taking the unit off says, as an i18n key.
  clearLabel?: string
  // The unit may be any hero, picked in the owner's own hero picker.
  anyHero?: boolean
}>()

const emit = defineEmits<{
  pick: [unitId: number | null]
  confirm: []
  browse: []
  close: []
}>()

const i18n = useI18nStore()
const { unitName, unitImage } = useUnitLabels()

const root = useTemplateRef<HTMLElement>('root')
useOverlay({
  elementRef: root,
  detachedRef: computed(() => picker.opener),
  onClose: () => emit('close'),
  capture: true,
})
const giveFocusBack = holdFocus()
onMounted(() => root.value?.querySelector('button')?.focus({ preventScroll: true }))
onBeforeUnmount(() => {
  if (root.value?.contains(document.activeElement))
    giveFocusBack(picker.opener as HTMLElement | SVGElement)
})
</script>

<template>
  <div
    ref="root"
    class="picker"
    :style="{ '--tile-x': `${picker.left * 100}%`, top: `${picker.top * 100}%` }"
    role="dialog"
    :aria-label="i18n.t('app.import-tile', { tile: picker.hexId })"
  >
    <span class="picker-head">{{ i18n.t('app.import-tile', { tile: picker.hexId }) }}</span>
    <button
      v-if="confirm !== undefined"
      type="button"
      class="picker-item confirm"
      @click="emit('confirm')"
    >
      {{ i18n.t('app.import-confirm', { value: unitName(confirm) }) }}
    </button>
    <div class="picker-heroes">
      <button
        v-for="item in items.heroes"
        :key="item.unitId"
        type="button"
        class="picker-item hero"
        :class="{ on: item.unitId === pickedHere }"
        :aria-current="item.unitId === pickedHere || undefined"
        @click="emit('pick', item.unitId)"
      >
        <img class="picker-portrait" :src="unitImage(item.unitId)" alt="" />
        <span class="picker-name">{{ unitName(item.unitId) }}</span>
        <span v-if="item.tile !== null && item.tile !== picker.hexId" class="picker-tile">
          {{ item.tile }}
        </span>
      </button>
    </div>
    <div v-if="items.extras.length" class="picker-extras">
      <button
        v-for="item in items.extras"
        :key="item.unitId"
        type="button"
        class="picker-item extra"
        :class="{ on: item.unitId === pickedHere }"
        :aria-current="item.unitId === pickedHere || undefined"
        :title="unitName(item.unitId)"
        :aria-label="unitName(item.unitId)"
        @click="emit('pick', item.unitId)"
      >
        <img class="picker-portrait" :src="unitImage(item.unitId)" alt="" />
      </button>
    </div>
    <button v-if="anyHero" type="button" class="picker-item browse" @click="emit('browse')">
      {{ i18n.t('app.pick-hero') }}
    </button>
    <button
      v-if="pickedHere !== null"
      type="button"
      class="picker-item clear"
      @click="emit('pick', null)"
    >
      {{ i18n.t(clearLabel) }}
    </button>
  </div>
</template>

<style scoped>
.picker {
  --picker-half: min(162px, 50%);
  position: absolute;
  z-index: 2;
  left: clamp(var(--picker-half), var(--tile-x), calc(100% - var(--picker-half)));
  width: max-content;
  max-width: calc(2 * var(--picker-half));
  transform: translate(-50%, 12px);
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  border: 1px solid var(--import-border-strong);
  border-radius: var(--radius-medium);
  background: var(--float-dark-background);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
}

.picker-head {
  padding: 2px 6px 4px;
  font-size: 0.7rem;
  color: var(--import-label);
}

.picker-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 6px;
  border: none;
  border-radius: var(--radius-small);
  background: none;
  color: var(--import-text);
  font: inherit;
  font-size: 0.8rem;
  text-align: left;
  cursor: pointer;
}

.picker-item:hover,
.picker-item:focus-visible {
  background: var(--import-surface-hover);
  outline: none;
}

.picker-item.on {
  background: var(--import-surface);
  font-weight: 700;
}

.picker-item.browse,
.picker-item.clear {
  justify-content: center;
}

.picker-item.clear {
  color: var(--import-bad);
}

.picker-item.confirm {
  justify-content: center;
  border: 1px solid currentColor;
  color: var(--import-warn);
  font-weight: 700;
}

.picker-heroes {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-width: calc(5 * 58px + 4 * 4px);
}

.picker-item.hero {
  position: relative;
  flex-direction: column;
  gap: 3px;
  width: 58px;
  padding: 5px 2px;
}

.picker-item.hero .picker-name {
  max-width: 100%;
  font-size: 0.68rem;
  text-align: center;
}

.picker-item.hero .picker-tile {
  position: absolute;
  top: 2px;
  right: 4px;
  padding: 0 4px;
  border-radius: var(--radius-small);
  background: var(--import-surface-hover);
  color: var(--import-text);
}

.picker-extras {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  padding-top: 6px;
  border-top: 1px solid var(--import-border);
}

.picker-item.extra {
  padding: 3px;
}

.picker-portrait {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
  background: var(--import-surface);
}

.picker-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.picker-tile {
  font-size: 0.7rem;
  color: var(--import-text-dim);
  font-variant-numeric: tabular-nums;
}
</style>
