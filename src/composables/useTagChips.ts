import { computed, type Ref } from 'vue'

import { chipActive, toggleChip, type TagChip } from '@/lib/tags'
import type { TagPick } from '@/lib/types/skill'
import { useI18nStore } from '@/stores/i18n'
import { tagPickLabel } from '@/utils/skillLabels'

export interface HeaderChip {
  readonly key: string
  readonly label: string
  readonly active: boolean
}

const chipKey = (chip: TagChip): string => `${chip.tag}:${chip.mods.join(',')}`

/* The chips over skill text, which filter that text alone. What a list of heroes
 * or items shows is filtered by the list itself (useListFilters), and neither
 * reads the other: one is about what to read, the other about whom to pick. */
export function useTagChips(chips: () => readonly TagChip[], picks: Ref<readonly TagPick[]>) {
  const i18n = useI18nStore()
  const headerChips = computed((): HeaderChip[] =>
    chips().map((chip) => ({
      key: chipKey(chip),
      label: tagPickLabel(chip, i18n.currentLocale),
      active: chipActive(picks.value, chip),
    })),
  )
  const toggle = (at: number): void => {
    picks.value = toggleChip(picks.value, chips()[at]!)
  }
  const clear = (): void => {
    picks.value = []
  }
  return { headerChips, toggle, clear }
}
