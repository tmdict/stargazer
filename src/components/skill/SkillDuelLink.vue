<script setup lang="ts">
/* The link from a skill or an item's details to its part of the Honor Duel
   interactions page: one line in a note of its own, in the site's language,
   with the mode's name in the look of a note's title. */

import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import SkillSnippet from './SkillSnippet.vue'
import IconLink from '@/components/ui/IconLink.vue'
import { HD_INTERACTIONS_PATH } from '@/lib/guide'
import { useI18nStore } from '@/stores/i18n'

// `part` is the part's id on the page, `name` the hero or item it is about.
const { part, name } = defineProps<{ part: string; name: string }>()

const i18n = useI18nStore()
const label = computed(() => i18n.t('app.duel-part-link', { name }))
</script>

<template>
  <SkillSnippet>
    <RouterLink
      class="skill-duel-link"
      :lang="i18n.currentLocale"
      :to="{ path: HD_INTERACTIONS_PATH, hash: `#${part}` }"
    >
      <span class="skill-snippet-label">{{ i18n.t('app.honor-duel') }}</span>
      <IconLink class="mark" :size="14" aria-hidden="true" />
      <span>{{ label }}</span>
    </RouterLink>
  </SkillSnippet>
</template>

<style scoped>
.skill-duel-link {
  display: flex;
  align-items: center;
  gap: 8px;
  color: inherit;
  font-size: var(--reading-secondary-size);
  font-weight: 500;
  line-height: var(--reading-leading);
}

.skill-duel-link:hover {
  color: var(--color-accent);
  text-decoration: none;
}

.mark {
  flex: none;
  color: var(--reading-muted);
}
</style>
