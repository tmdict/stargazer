import { computed, ref } from 'vue'

import { inMenus } from '@/lib/mechanics'
import { useI18nStore } from '@/stores/i18n'
import { tagLabel } from '@/utils/skillLabels'

interface Tagged {
  tags?: Readonly<Record<string, unknown>>
}

export interface TagFilterChip {
  tag: string
  label: string
  // How many of the list's items carry the tag.
  count: number
}

const hasTag = ({ tags }: Tagged, tag: string): boolean => !!tags && Object.hasOwn(tags, tag)

/* A list's filter by tag: the chips its items offer, each with how many items
   carry the tag, and the items left once tags are picked. An item stays when
   it has any picked tag, whatever its modifiers. */
export function useTagFilter(items: () => readonly Tagged[]) {
  const i18n = useI18nStore()
  const picked = ref<readonly string[]>([])

  const toggle = (tag: string) => {
    picked.value = picked.value.includes(tag)
      ? picked.value.filter((t) => t !== tag)
      : [...picked.value, tag]
  }

  const chips = computed<TagFilterChip[]>(() => {
    const all = items()
    const tags = [...new Set(all.flatMap((item) => Object.keys(item.tags ?? {})))]
      .filter(inMenus)
      .sort()
    return tags.map((tag) => ({
      tag,
      label: tagLabel(tag, i18n.currentLocale),
      count: all.filter((item) => hasTag(item, tag)).length,
    }))
  })

  const shown = <T extends Tagged>(list: readonly T[]): readonly T[] =>
    picked.value.length
      ? list.filter((item) => picked.value.some((tag) => hasTag(item, tag)))
      : list

  return { picked, toggle, chips, shown }
}
