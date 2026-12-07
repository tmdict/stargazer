<script setup lang="ts">
import { computed } from 'vue'
import { useHead } from '@unhead/vue'

import SkillsBrowser from '@/components/skill/SkillsBrowser.vue'
import { SITE_ORIGIN } from '@/lib/site'
import type { SkillLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'

// The /skills index and every hero's page are this one view, so moving between
// them keeps the hero list, and its phone sheet glides instead of being
// rebuilt. A hero route passes its params as props (`props: true`); the index
// passes none.
const props = defineProps<{ name?: string; textLocale?: string }>()

const i18n = useI18nStore()

const slug = computed(() => props.name?.toLowerCase() ?? null)
// The prefix is the skill-text language, already validated by the route's
// param regex. The index has none: hero tiles link into skill pages, so it
// starts the reader in the saved skill-text language (else the app locale).
const lang = computed(
  () => (props.textLocale as SkillLocale | undefined) ?? i18n.effectiveSkillLocale,
)

// A hero's page writes its own head from its content (setupSkillContentMeta).
useHead(
  computed(() =>
    slug.value === null
      ? {
          title: 'Skills | Stargazer',
          meta: [{ property: 'og:url', content: `${SITE_ORIGIN}/skills` }],
          link: [{ rel: 'canonical', href: `${SITE_ORIGIN}/skills` }],
        }
      : {},
  ),
)
</script>

<template>
  <!-- An unknown slug degrades to the empty reader prompt + the full grid,
       so a stale/typo'd URL lands on a usable page rather than a dead end. -->
  <SkillsBrowser :slug :lang />
</template>
