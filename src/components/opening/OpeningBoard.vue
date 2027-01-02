<script setup lang="ts">
/* What the Opening list draws over the board. At Start, the first step of each unit
   and every status it gets. At a step, only what the step is about: its number on the
   unit whose step it is, the statuses it is about, whom it picks and who moved.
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
import { useOpeningStore } from '@/stores/opening'
import { TEAM_COLORS } from '@/utils/tileStateFormatting'

defineProps<{ showSkin: boolean }>()

const ctx = useGridContext()
const store = useOpeningStore()
const { statuses, nameOf, imageOf, unitOf } = useOpeningWords()
const { spriteStyle } = useUnitSprite()
const arrowStyle = useArrowStyle()

// The step each unit carries the number of.
const stepNumbers = computed(() => {
  if (store.step) return new Map([[store.step.unit, store.at]])
  const first = new Map<number, number>()
  store.opening?.steps.forEach(({ unit }, i) => {
    if (!first.has(unit)) first.set(unit, i + 1)
  })
  return first
})

const marks = computed(() =>
  store.units.map((unit) => ({
    unit,
    statuses: statuses.value.get(unit.number),
    stepNumber: stepNumbers.value.get(unit.number),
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
    <div v-for="{ unit, stepNumber, acts, style } in marks" :key="unit.number" :style>
      <span v-if="acts" class="acts" />
      <OpeningNumber v-if="stepNumber" class="number" :number="stepNumber" :team="unit.team" />
    </div>
    <!-- After every number, so that the number of a unit in the next row never covers them. -->
    <div v-for="{ unit, statuses: names, style } in marks" :key="`statuses-${unit.number}`" :style>
      <span v-if="names" class="statuses">
        <span v-for="name in names" :key="name">{{ name }}</span>
      </span>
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
// Keeps a move's arrowhead clear of the ring round the unit it ends at.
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

.acts {
  position: absolute;
  inset: -9px;
  border: 2.5px dashed var(--color-text-primary);
  border-radius: 50%;
}

/* The statuses stand at the top of a unit and the number at the bottom, both far
   enough inside it to stay clear of most marks of the next row. Each further line
   goes up, off the face. */
.statuses {
  position: absolute;
  bottom: calc(100% - 20px);
  left: 50%;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: max-content;
  max-width: 128%;
  padding: 2px 5px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 5px;
  background: rgba(20, 20, 20, 0.5);
  backdrop-filter: blur(4px);
  color: #fff;
  font-size: 0.62rem;
  font-weight: 600;
  line-break: strict;
  line-height: 1.2;
  text-align: center;
  text-shadow:
    0 0 2px rgba(0, 0, 0, 0.75),
    0 1px 1px rgba(0, 0, 0, 0.5);
  text-wrap: balance;
  transform: translateX(-50%);
}

.statuses:lang(ko) {
  word-break: keep-all;
}

.number {
  position: absolute;
  bottom: -4px;
  left: 50%;
  border: 2px solid #fff;
  transform: translateX(-50%);
}

@media (max-width: 768px) {
  .statuses {
    bottom: calc(100% - 15px);
    max-width: 124%;
    padding: 1px 3px;
    border-radius: 4px;
    font-size: 0.53rem;
  }
}
</style>
