<script setup lang="ts">
/* A hero named in running text: the small portrait and the name in the site's
   language, linked to the hero's skill page. */

import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import GuidePortrait from './GuidePortrait.vue'
import { skillPath } from '@/lib/skillPath'
import { useI18nStore } from '@/stores/i18n'
import { curatedHeroName } from '@/utils/skillLabels'

const { slug } = defineProps<{ slug: string }>()

const i18n = useI18nStore()
const lang = computed(() => i18n.currentLocale)
</script>

<template>
  <RouterLink class="guide-hero-name" :to="skillPath(lang, slug)">
    <GuidePortrait :slug :lang :size="20" />{{ curatedHeroName(slug, lang) }}</RouterLink
  >
</template>

<style scoped>
.guide-hero-name {
  --disc-ring: var(--disc-ring-dark);
  font-weight: 600;
  white-space: nowrap;
  color: inherit;
}

.guide-hero-name:hover {
  color: var(--color-accent);
  text-decoration: none;
}

.guide-hero-name :deep(.disc) {
  margin-right: 5px;
  vertical-align: -5px;
  box-shadow: 0 0 0 1px var(--disc-ring);
}
</style>
