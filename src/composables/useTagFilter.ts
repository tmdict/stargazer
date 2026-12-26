import { computed, ref } from 'vue'

import { inMenus } from '@/lib/mechanics'
import { useI18nStore } from '@/stores/i18n'
import { tagLabel } from '@/utils/skillLabels'

interface Tagged {
  tags?: readonly string[]
}

/* A list's filter by tag: the chips its items offer, each with how many items
   carry the tag, and the items left once tags are picked. An item stays when
   it has any picked tag. */
export function useTagFilter(items: () => readonly Tagged[]) {
  const i18n = useI18nStore()
  const picked = ref<readonly string[]>([])

  const toggle = (tag: string) => {
    picked.value = picked.value.includes(tag)
      ? picked.value.filter((t) => t !== tag)
      : [...picked.value, tag]
  }

  const chips = computed(() => {
    const all = items()
    const tags = [...new Set(all.flatMap((item) => item.tags ?? []))].filter(inMenus).sort()
    return tags.map((tag) => ({
      tag,
      label: tagLabel(tag, i18n.currentLocale),
      count: all.filter((item) => item.tags?.includes(tag)).length,
    }))
  })

  const shown = <T extends Tagged>(list: readonly T[]): readonly T[] =>
    picked.value.length
      ? list.filter((item) => picked.value.some((tag) => item.tags?.includes(tag)))
      : list

  return { picked, toggle, chips, shown }
}
