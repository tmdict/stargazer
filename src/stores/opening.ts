/* What the Arena page and its board share about the Opening list: whether it is
 * open, which side attacks and the step on show. The engine and the table load
 * with the list, which writes the steps here. Nothing of it is stored. */

import { computed, ref, shallowRef, watch } from 'vue'
import { defineStore } from 'pinia'

import type { UnitStand } from '@/lib/layout'
import type { Opening } from '@/lib/opening/engine'
import { OPENING_PUBLIC } from '@/lib/opening/pack'
import { Team } from '@/lib/types/team'

export const useOpeningStore = defineStore('opening', () => {
  // In the Arena's row of lists. Once opened by its address it stays there
  // until the page is loaded again.
  const listed = ref(OPENING_PUBLIC)
  const open = ref(false)
  const attacker = ref<Team>(Team.ALLY)
  const opening = shallowRef<Opening | null>(null)

  // 0 is Start, where the board is the visitor's own; any step after it is
  // drawn from the engine's copy.
  const at = ref(0)
  const playing = ref(false)
  const step = computed(() => (open.value ? opening.value?.steps[at.value - 1] : undefined) ?? null)
  const units = computed(() => step.value?.board ?? opening.value?.units ?? [])

  const goTo = (next: number): void => {
    playing.value = false
    at.value = Math.min(Math.max(next, 0), opening.value?.steps.length ?? 0)
  }
  const toStart = (): void => goTo(0)

  // Any change to the formation or the attacking side is a new opening.
  watch([opening, open], toStart, { flush: 'sync' })

  // Where each unit stands, by its number. Units on one tile stand side by
  // side, the one placed there in the middle.
  const stands = computed(() => {
    const onTile = new Map<number, number>()
    const moved = (unit: { start: number; tile: number }) => Number(unit.start !== unit.tile)
    return new Map(
      [...units.value]
        .sort((a, b) => moved(a) - moved(b))
        .map(({ number, tile }): [number, UnitStand] => {
          const before = onTile.get(tile) ?? 0
          onTile.set(tile, before + 1)
          return [number, { tile, shift: before / 2 }]
        }),
    )
  })

  // The same for the board's own units, by the tile they were placed on.
  const placedStands = computed(() =>
    step.value
      ? new Map(opening.value!.units.map(({ number, start }) => [start, stands.value.get(number)!]))
      : null,
  )
  const passedOver = computed(() => {
    if (!step.value) return null
    const numbers = new Set(step.value.passedOver.map(({ unit }) => unit))
    return new Set(units.value.filter((unit) => numbers.has(unit.number)).map((unit) => unit.start))
  })

  return {
    listed,
    open,
    attacker,
    opening,
    at,
    playing,
    step,
    units,
    stands,
    placedStands,
    passedOver,
    goTo,
    toStart,
  }
})
