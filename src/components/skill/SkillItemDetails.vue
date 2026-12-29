<script setup lang="ts">
/* What the popup of a unit or an item other than a hero holds: its name, the chips that
   filter its text by tag, its facts and its text, as a hero's popup has them. */

import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

import SkillItemText from './SkillItemText.vue'
import SkillReaderHeader from './SkillReaderHeader.vue'
import { useSkillChips } from '@/composables/useSkillChips'
import { guidePath } from '@/lib/guide'
import type { Pin } from '@/lib/tags'
import type { ItemTags, TagPick } from '@/lib/types/skill'
import type { ItemTextPart } from '@/utils/itemText'
import { itemVocabulary } from '@/utils/tagData'

const props = defineProps<{
  title: string
  // Its data file's name.
  slug: string
  tags?: ItemTags
  facts: readonly string[]
  // Null while the text is on its way.
  parts: readonly ItemTextPart[] | null
  failed?: boolean
  // Chips to open on: the Mechanics guide's picks.
  initialChips?: readonly TagPick[]
}>()

const tags = props.tags ?? {}
const { onGuide, picks, headerChips, toggle, clear, more, unfold, applyChips } = useSkillChips(
  tags,
  itemVocabulary([{ tags }]),
  props.initialChips,
)

// An item without a tag is not on the guide.
const guide = computed<RouteLocationRaw | undefined>(() => {
  if (onGuide) return undefined
  const path = guidePath('mechanics')
  return Object.keys(tags).length > 0 ? { path, hash: `#${props.slug}` } : path
})

const shown = computed(() =>
  (props.parts ?? [])
    .map((part, at) => {
      const pin: Pin = part.heading ? (`skill${at + 1}` as Pin) : 'level'
      const { slotTags, highlight, visible } = applyChips(pin)
      // The chips over a single text already say what is in it.
      return { ...part, visible, highlight, slotTags: part.heading ? slotTags : undefined }
    })
    .filter(({ visible }) => visible),
)
</script>

<template>
  <SkillReaderHeader
    :title
    :facts
    :chips="headerChips"
    :resettable="picks.length > 0"
    :guide
    :more
    :unfold
    @toggle="toggle"
    @clear="clear"
  />
  <SkillItemText v-if="parts || failed" :parts="shown" :failed />
  <slot />
</template>
