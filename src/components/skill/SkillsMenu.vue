<script setup lang="ts">
/* The top bar's Skills tab: the owner's link to the hero list, with a list of
   each Skills page that opens on mouse hover. Touch screens keep the plain
   link, and reach the pages by the tabs in the page's panel. */

import { computed } from 'vue'
import { useRoute } from 'vue-router'

import DropdownSelect, { type DropdownItem } from '@/components/ui/DropdownSelect.vue'
import type { SkillLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { skillsMenu } from '@/utils/skillsMenu'

const i18n = useI18nStore()
const route = useRoute()

const open = computed(() => {
  if (route.meta.skillKind) return route.meta.skillKind
  return route.meta.skillText || route.name === 'skills' ? 'heroes' : null
})

// A move between pages of skill text stays in the language being read.
const textLang = computed(() =>
  route.meta.skillText ? (route.params.textLocale as SkillLocale) : i18n.effectiveSkillLocale,
)

const items = computed<DropdownItem[]>(() =>
  skillsMenu(i18n.currentLocale, textLang.value).flatMap((section) =>
    section.entries.map(({ key, label, to }, at) => ({
      key,
      label,
      to,
      selected: key === open.value,
      ...(at === 0 && { section: section.label }),
    })),
  ),
)
</script>

<template>
  <DropdownSelect variant="nav" :label="i18n.t('app.skills')" :items>
    <template #trigger>
      <slot :active="open !== null" />
    </template>
  </DropdownSelect>
</template>
