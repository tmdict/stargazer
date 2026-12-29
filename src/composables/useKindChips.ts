import { computed, type Ref } from 'vue'

import { useTagChips } from '@/composables/useTagChips'
import { inMenus } from '@/lib/mechanics'
import { matchesPick, tagPick, type TagChip } from '@/lib/tags'
import type { TagPick } from '@/lib/types/skill'
import type { SkillItem } from '@/utils/skillItems'
import { itemVocabulary } from '@/utils/tagData'

type Items = readonly SkillItem[]

/** A chip for each mechanic of the items that the menus offer. */
export const kindChips = (items: Items): TagChip[] => {
  const vocabulary = itemVocabulary(items)
  return [...vocabulary.keys()]
    .filter(inMenus)
    .map((tag) => ({ ...tagPick(tag, vocabulary), whole: true }))
}

/** The items with any of the picks, or all of them with none. */
export const itemsWith = (picks: readonly TagPick[], items: Items): Items =>
  picks.length > 0
    ? items.filter(({ tags }) => picks.some((pick) => matchesPick(tags ?? {}, pick)))
    : items

/* The chips over a page that lists a whole kind, and the items they leave. */
export function useKindChips(items: () => Items, picks: Ref<readonly TagPick[]>) {
  const chips = computed(() => kindChips(items()))
  const { headerChips, toggle, clear } = useTagChips(() => chips.value, picks)
  return { headerChips, toggle, clear, shown: computed(() => itemsWith(picks.value, items())) }
}
