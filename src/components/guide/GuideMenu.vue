<script setup lang="ts">
/* The top bar's Guide tab: the owner's link to the guide index, with a list
   of each guide page that opens on mouse hover. Touch screens keep the plain
   link. */

import { computed } from 'vue'
import { useRoute } from 'vue-router'

import DropdownSelect, { type DropdownItem } from '@/components/ui/DropdownSelect.vue'
import { useI18nStore } from '@/stores/i18n'
import { guideMenu } from '@/utils/guideMenu'

const i18n = useI18nStore()
const route = useRoute()

const items = computed<DropdownItem[]>(() =>
  guideMenu(i18n.currentLocale).flatMap((section) =>
    section.entries.map(({ key, label, to, outside, live }, at) => ({
      key,
      label,
      ...(live && { meta: i18n.t('app.current-season'), metaColor: 'var(--color-accent)' }),
      selected: route.name === key,
      ...(at === 0 && { section: section.label }),
      ...(outside ? { href: to } : { to }),
    })),
  ),
)
</script>

<template>
  <DropdownSelect variant="nav" :label="i18n.t('app.guide')" :items>
    <template #trigger>
      <slot />
    </template>
  </DropdownSelect>
</template>
