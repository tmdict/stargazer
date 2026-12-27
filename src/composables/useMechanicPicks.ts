import { computed, readonly, ref } from 'vue'

import { useEnergyValue } from '@/composables/useEnergyValue'
import {
  ENERGY_KEY,
  isEnergyPick,
  matchesMechanic,
  pickKey,
  type MechanicPick,
} from '@/lib/mechanics'
import { tagPick, type TagVocabulary } from '@/lib/tags'
import type { CharacterType } from '@/lib/types/character'

interface Picked {
  // A tag, or the energy filter's key.
  key: string
  mods: readonly string[]
}

/* The Mechanics guide's selection: the mechanics picked, in the order they
 * were, with the modifiers picked under each. A hero has to satisfy every
 * pick. */
export function useMechanicPicks(vocabulary: TagVocabulary) {
  const picked = ref<readonly Picked[]>([])
  const energyValue = useEnergyValue()

  /** A mechanic by itself, as its row in the list picks it. */
  const plainPick = (key: string): MechanicPick =>
    key === ENERGY_KEY ? { energyAbove: energyValue.value } : tagPick(key, vocabulary)

  const picks = computed(() =>
    picked.value.map(({ key, mods }): MechanicPick =>
      mods.length > 0 ? { tag: key, mods } : plainPick(key),
    ),
  )

  const remove = (key: string): void => {
    picked.value = picked.value.filter((pick) => pick.key !== key)
  }

  /** Picks a mechanic by itself. One picked already keeps its place and loses its
   * modifiers. */
  function add(key: string): void {
    const plain: Picked = { key, mods: [] }
    picked.value = picked.value.some((pick) => pick.key === key)
      ? picked.value.map((pick) => (pick.key === key ? plain : pick))
      : [...picked.value, plain]
  }

  function toggle(key: string): void {
    if (picked.value.some((pick) => pick.key === key)) remove(key)
    else add(key)
  }

  function toggleModifier(tag: string, mod: string): void {
    picked.value = picked.value.map((pick) => {
      if (pick.key !== tag) return pick
      const mods = pick.mods.includes(mod)
        ? pick.mods.filter((m) => m !== mod)
        : [...pick.mods, mod].sort()
      return { key: tag, mods }
    })
  }

  function setEnergy(value: number): void {
    energyValue.value = value
    add(ENERGY_KEY)
  }

  const clear = (): void => {
    picked.value = []
  }

  /** A link's pick, replacing the selection. */
  function open(pick: MechanicPick): void {
    if (isEnergyPick(pick)) energyValue.value = pick.energyAbove
    // A tag whose name includes its modifier has none to switch off.
    const mods = isEnergyPick(pick) || vocabulary.get(pick.tag)?.solo ? [] : pick.mods
    picked.value = [{ key: pickKey(pick), mods }]
  }

  const matches = (hero: Pick<CharacterType, 'tags' | 'energy'>): boolean =>
    picks.value.every((pick) => matchesMechanic(hero, pick))

  return {
    picks,
    energyValue: readonly(energyValue),
    plainPick,
    add,
    toggle,
    toggleModifier,
    setEnergy,
    remove,
    clear,
    open,
    matches,
  }
}
