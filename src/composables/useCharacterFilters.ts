import { computed, readonly, ref, type Ref } from 'vue'

import { useEnergyValue } from '@/composables/useEnergyValue'
import { compareCharacters } from '@/lib/filterOrder'
import { isEnergyPick, matchesMechanic, type MechanicPick, type Tagged } from '@/lib/mechanics'
import type { CharacterType } from '@/lib/types/character'
import type { TagPick } from '@/lib/types/skill'

/** What the filters read of an entry. */
export interface Listed extends Tagged {
  readonly faction?: string
  readonly class?: string
}

/** A hero list's filters, with the heroes in the order every hero list uses. */
export function useCharacterFilters(characters: Ref<readonly CharacterType[]>) {
  const filters = useListFilters(characters)
  const filteredCharacters = computed(() => [...filters.filtered.value].sort(compareCharacters))
  return { ...filters, filteredCharacters }
}

/** Filter state + filtered list. UI lives in CharacterFilterStrip. */
export function useListFilters<T extends Listed>(listed: Ref<readonly T[]>) {
  const factionFilter = ref('')
  const classFilter = ref('')

  // A list holds a tag pick or the energy pick. The energy pick is built from
  // the shared value, so every list that has it on filters by the same number.
  const tagFilter = ref<TagPick | null>(null)
  const energyPicked = ref(false)
  const energyValue = useEnergyValue()
  const mechanicFilter = computed<MechanicPick | null>({
    get: () => (energyPicked.value ? { energyAbove: energyValue.value } : tagFilter.value),
    set: (pick) => {
      if (pick && isEnergyPick(pick)) {
        energyValue.value = pick.energyAbove
        energyPicked.value = true
        tagFilter.value = null
      } else {
        energyPicked.value = false
        tagFilter.value = pick
      }
    },
  })

  // An item without a faction or a class passes only while no such filter is on.
  const passesFilters = (unit: { faction?: string; class?: string }): boolean =>
    (!factionFilter.value || unit.faction === factionFilter.value) &&
    (!classFilter.value || unit.class === classFilter.value)

  // Every filter but the mechanic one applied: the list the mechanics menu
  // counts in, so each count is what picking that entry would leave.
  const mechanicPool = computed(() => listed.value.filter(passesFilters))

  const filtered = computed(() => {
    const pick = mechanicFilter.value
    return pick ? mechanicPool.value.filter((c) => matchesMechanic(c, pick)) : mechanicPool.value
  })

  return {
    factionFilter,
    classFilter,
    passesFilters,
    mechanicFilter,
    mechanicPool,
    filtered,
    energyPicked: readonly(energyPicked),
  }
}
