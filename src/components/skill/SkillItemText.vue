<script setup lang="ts">
/* The skill text of a unit or item other than a hero, in its popup and on its
   page. A season can ship before the data pack carries its text, and a line in
   the site's language then says so. */

import SkillSection from './SkillSection.vue'
import { useI18nStore } from '@/stores/i18n'
import type { ItemTextPart } from '@/utils/itemText'

defineProps<{
  parts: readonly (ItemTextPart & { slotTags?: string[]; highlight?: number[] })[]
  // Whether the text could not be downloaded.
  failed?: boolean
  // The item is one of several on a page (SkillSectionHeader).
  nested?: boolean
}>()

const i18n = useI18nStore()
</script>

<template>
  <SkillSection
    v-for="(part, i) in parts"
    :key="i"
    :heading="part.heading"
    :levels="part.levels"
    :slot-tags="part.slotTags"
    :highlight-levels="part.highlight"
    :nested
  />
  <p v-if="!parts.length" class="details-pending" :lang="i18n.currentLocale">
    {{ i18n.t(failed ? 'app.skill-load-failed' : 'app.skill-details-pending') }}
  </p>
</template>
