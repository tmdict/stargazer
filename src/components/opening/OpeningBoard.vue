<script setup lang="ts">
/* What the Opening list draws over the board: each unit's number in the order,
   and at a step who is protected, whose step it is, whom it picks and who moved.
   A moved unit is the board's own, drawn on its new tile (GridCharacters); a copy
   stays where it stood before. */

import { computed } from 'vue'

import OpeningNumber from './OpeningNumber.vue'
import GridArrow from '@/components/grid/GridArrow.vue'
import GridArrowLayer from '@/components/grid/GridArrowLayer.vue'
import GridPointer from '@/components/grid/GridPointer.vue'
import UnitPortrait from '@/components/grid/UnitPortrait.vue'
import { useArrowStyle } from '@/composables/useArrowLayer'
import { useGridContext } from '@/composables/useGridContext'
import { useOpeningWords } from '@/composables/useOpeningWords'
import { useUnitSprite } from '@/composables/useUnitSprite'
import { PORTRAIT_RADIUS } from '@/lib/layout'
import type { OpeningUnit } from '@/lib/opening/engine'
import { CANNOT_BE_PICKED } from '@/lib/opening/protection'
import { useOpeningStore } from '@/stores/opening'
import { TEAM_COLORS } from '@/utils/tileStateFormatting'

defineProps<{ showSkin: boolean }>()

const ctx = useGridContext()
const store = useOpeningStore()
const { nameOf, imageOf, unitOf } = useOpeningWords()
const { spriteStyle } = useUnitSprite()
const arrowStyle = useArrowStyle()

const ringOf = ({ protections }: OpeningUnit): 'solid' | 'dotted' | undefined => {
  if (!store.step || !protections.length) return undefined
  return protections.some(({ type }) => CANNOT_BE_PICKED.includes(type)) ? 'solid' : 'dotted'
}

const marks = computed(() =>
  store.units.map((unit) => ({
    unit,
    ring: ringOf(unit),
    acts: unit.number === store.step?.unit,
    style: spriteStyle(store.stands.get(unit.number)!),
  })),
)

// The board draws the units placed on it; the ones that joined are drawn here.
const joined = computed(() => {
  const placed = store.opening?.units.length ?? 0
  return marks.value.filter(({ unit }) => unit.number > placed)
})

const moves = computed(() =>
  (store.step?.moves ?? []).map(({ unit, from, to }) => ({
    unit: unitOf(unit),
    from: ctx.grid.getHexById(from),
    to: ctx.grid.getHexById(to),
    style: spriteStyle({ tile: from, shift: 0 }),
  })),
)

const color = computed(() => store.step && TEAM_COLORS[unitOf(store.step.unit).team])

const hexOf = (number: number) =>
  ctx.grid.getHexById(store.units.find((unit) => unit.number === number)!.tile)

const picked = computed(() =>
  (store.step?.events ?? []).flatMap((event) => {
    const self = store.step!.unit
    switch (event.kind) {
      case 'pick':
      case 'protect':
      case 'range':
      case 'energy':
        return event.units.filter((unit) => unit !== self)
      default:
        return []
    }
  }),
)
const arrows = computed(() =>
  [...new Set(picked.value)].map((number) => ({
    number,
    from: hexOf(store.step!.unit),
    to: hexOf(number),
  })),
)
</script>

<template>
  <div class="opening-board">
    <div v-for="{ unit, style } in moves" :key="`from-${unit.number}`" class="origin" :style>
      <UnitPortrait :unit-id="unit.id" :team="unit.team" :show-skin :name="nameOf(unit.id)" />
    </div>
    <div v-for="{ unit, style } in joined" :key="`joined-${unit.number}`" :style>
      <UnitPortrait
        :unit-id="unit.id"
        :team="unit.team"
        :show-skin
        :name="nameOf(unit.id)"
        :picture="imageOf(unit.id)"
      />
      <GridPointer v-if="ctx.perspective" />
    </div>
    <div v-for="{ unit, ring, acts, style } in marks" :key="unit.number" :style>
      <span v-if="ring" class="ring" :class="ring" />
      <span v-if="acts" class="acts" :class="{ outside: ring }" />
      <OpeningNumber class="number" :number="unit.number" :team="unit.team" />
    </div>
  </div>
  <GridArrowLayer v-if="color">
    <GridArrow
      v-for="{ number, from, to } in arrows"
      :id="`opening-${number}`"
      :key="number"
      :start-hex="from"
      :end-hex="to"
      :color
      :stroke-width="arrowStyle.strokeWidth"
      :arrowhead-size="arrowStyle.arrowheadSize"
    />
    <GridArrow
      v-for="{ unit, from, to } in moves"
      :id="`opening-move-${unit.number}`"
      :key="`move-${unit.number}`"
      :start-hex="from"
      :end-hex="to"
      :start-radius="PORTRAIT_RADIUS"
      :character-radius="PORTRAIT_RADIUS + MARK_ROOM"
      :color
      :stroke-width="arrowStyle.strokeWidth"
      :arrowhead-size="arrowStyle.arrowheadSize"
      dashed
    />
  </GridArrowLayer>
</template>

<script lang="ts">
// Keeps a move's arrowhead clear of the rings round the unit it ends at.
const MARK_ROOM = 9
</script>

<style scoped>
.opening-board {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.origin {
  opacity: 0.38;
  filter: grayscale(0.35);
}

.ring,
.acts {
  position: absolute;
  inset: -5px;
  border-radius: 50%;
}

.ring {
  border: 5px solid var(--skill-steel);
}

.ring.dotted {
  border-style: dotted;
}

.acts {
  border: 2.5px dashed var(--color-text-primary);
}

.acts.outside {
  inset: -11px;
}

.number {
  position: absolute;
  bottom: -9px;
  left: 50%;
  border: 2px solid #fff;
  transform: translateX(-50%);
}
</style>
