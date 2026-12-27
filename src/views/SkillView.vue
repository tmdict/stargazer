<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'

import SkillsBrowser from '@/components/skill/SkillsBrowser.vue'
import type { SkillKind } from '@/lib/skillKinds'
import type { SkillLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { SKILLS_INDEX_HEAD } from '@/utils/contentMeta'

// The /skills index, every hero's page and the pages of the other kinds are this
// one view, so moving between them keeps the panel, and its phone sheet glides
// instead of being rebuilt. A route with a language in its address passes its
// params as props (`props: true`); the index passes none.
const props = defineProps<{ name?: string; textLocale?: string }>()

const i18n = useI18nStore()
const route = useRoute()
const kind = computed<SkillKind | null>(() => route.meta.skillKind ?? null)

const slug = computed(() => props.name?.toLowerCase() ?? null)
// The prefix is the skill-text language, already validated by the route's
// param regex. The index has none: hero tiles link into skill pages, so it
// starts the reader in the saved skill-text language (else the app locale).
const lang = computed(
  () => (props.textLocale as SkillLocale | undefined) ?? i18n.effectiveSkillLocale,
)

// The other pages write their own heads from their content
// (setupSkillContentMeta, setupSkillKindContentMeta).
useHead(computed(() => (slug.value === null && kind.value === null ? SKILLS_INDEX_HEAD : {})))
</script>

<template>
  <!-- An unknown slug degrades to the empty reader prompt + the full grid,
       so a stale/typo'd URL lands on a usable page rather than a dead end. -->
  <SkillsBrowser :slug :kind :lang />
</template>
