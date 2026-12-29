<script setup lang="ts">
/* A hero's or an item's name (the slot) with what it is in a few plain words beside it,
   on the same baseline: a faction and a class, a season, an artifact's stats. */

import { useI18nStore } from '@/stores/i18n'

defineProps<{
  facts?: readonly string[]
  // The language of the facts, the site's by default.
  factsLang?: string
}>()

const i18n = useI18nStore()
</script>

<template>
  <div class="skill-name">
    <slot />
    <span v-if="facts?.length" class="facts reading-meta" :lang="factsLang ?? i18n.currentLocale">
      <span v-for="fact in facts" :key="fact">{{ fact }}</span>
    </span>
  </div>
</template>

<style scoped>
.skill-name {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 14px;
  min-width: 0;
}

.skill-name > :slotted(*) {
  margin: 0;
  text-align: left;
}

.facts {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0 14px;
}
</style>
