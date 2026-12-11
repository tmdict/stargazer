<script setup lang="ts">
/* One skill's content in a hero's part of the Honor Duel interactions page:
   the skill's name, which opens that skill on the hero's skill page, and the
   text under it. A hero's file holds one for each skill it covers. */

import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import { skillPath } from '@/lib/skillPath'
import type { SlotKey } from '@/lib/types/skill'
import { useI18nStore } from '@/stores/i18n'

// `name` is the game's name for the skill in the file's language.
const { hero, slotKey } = defineProps<{ hero: string; slotKey: SlotKey; name: string }>()

const i18n = useI18nStore()
const to = computed(() => ({ path: skillPath(i18n.currentLocale, hero), hash: `#${slotKey}` }))
</script>

<template>
  <h3 class="duel-skill">
    <RouterLink :to>{{ name }}</RouterLink>
  </h3>
  <slot />
</template>

<style scoped>
.duel-skill a {
  color: inherit;
}

.duel-skill a:hover {
  color: var(--color-accent);
}
</style>
