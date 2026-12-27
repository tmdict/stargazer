import { computed, nextTick, ref, shallowRef } from 'vue'

import { toBaseHeroId } from '@/lib/characters/character'
import { inPhantimalBand, phantimalOwnerId } from '@/lib/characters/phantimal'
import { DUEL_CREATURE_TEXT_IN_PACK } from '@/lib/hd/pack'
import type { CharacterType } from '@/lib/types/character'
import type { InspectTarget } from '@/lib/types/inspect'
import type { TagPick } from '@/lib/types/skill'
import { useGameDataStore } from '@/stores/gameData'
import { hasSkillLocale } from '@/utils/skillLocale'

/* The inspect gesture's detail popup (long-press, right-click, the lifted
 * unit's Skills button), shared by the boards and every icon that inspects.
 * State is a module-level singleton and InspectModals (mounted once at the
 * app root) renders it, so every surface opens the same modal instance. */

const target = shallowRef<InspectTarget | null>(null)
const open = ref(false)

// A hero has a skill page unless it is a placeholder or has no skill text, and
// without a page there is nothing to inspect. An Honor Duel creature has no
// page: its skills are in the data pack's creature text, when the pack holds it.
export const heroInspectTarget = (
  hero: CharacterType,
  chips?: readonly TagPick[],
): InspectTarget | null => {
  if (hero.creature) {
    return DUEL_CREATURE_TEXT_IN_PACK ? { kind: 'creature', creature: hero } : null
  }
  return !hero.placeholder && hasSkillLocale(hero.name)
    ? { kind: 'hero', slug: hero.name, chips }
    : null
}

// A unit on a board opens its owner: a companion or synergy copy its hero's
// skills, a phantimal's companion its phantimal's.
export const unitInspectTarget = (unitId: number): InspectTarget | null => {
  const gameData = useGameDataStore()
  if (inPhantimalBand(unitId)) {
    const phantimal = gameData.getPhantimalById(phantimalOwnerId(unitId))
    return phantimal ? { kind: 'phantimal', phantimal } : null
  }
  const hero = gameData.getCharacterById(toBaseHeroId(unitId))
  return hero ? heroInspectTarget(hero) : null
}

export function useInspect() {
  // The target's modal mounts closed and opens a tick later, so its enter
  // transition plays.
  const inspect = async (next: InspectTarget): Promise<void> => {
    open.value = false
    target.value = next
    await nextTick()
    open.value = true
  }

  const close = (): void => {
    open.value = false
  }

  return {
    target: computed(() => target.value),
    open: computed(() => open.value),
    inspect,
    close,
  }
}
