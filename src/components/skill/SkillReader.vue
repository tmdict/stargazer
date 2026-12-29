<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'

import SkillSections from './SkillSections.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconGlobe from '@/components/ui/IconGlobe.vue'
import { useRecentHeroes } from '@/composables/useRecentHeroes'
import type { SkillLocale } from '@/lib/types/i18n'
import type { TagPick } from '@/lib/types/skill'
import { useI18nStore } from '@/stores/i18n'
import { hasSkillLocale } from '@/utils/skillLocale'

import '@/styles/content.css'

const props = defineProps<{
  slug: string | null
  lang: SkillLocale
}>()

const picks = defineModel<readonly TagPick[]>('picks', { required: true })

// Tapping the empty placeholder reveals the panel (the mobile sheet); the
// parent decides what that means.
const emit = defineEmits<{ emptyClick: [] }>()

const i18n = useI18nStore()

// hasSkillLocale also covers the null-selection case (the /skills index).
const visibleSlug = computed(() => (props.slug && hasSkillLocale(props.slug) ? props.slug : null))

// Feeds the search overlay's empty state. Post-mount: SSG must not record.
const { record: recordRecentHero } = useRecentHeroes()
onMounted(() => {
  watch(visibleSlug, (slug) => slug && recordRecentHero(slug), { immediate: true })
})

// Remount per hero AND per text locale: SkillSections writes head meta and
// the html-lang override in setup, so a locale switch must re-run it.
const sectionsKey = computed(() => `${visibleSlug.value}:${props.lang}`)
</script>

<template>
  <div class="page-panel">
    <div class="content">
      <SkillSections
        v-if="visibleSlug"
        :key="sectionsKey"
        v-model:picks="picks"
        :slug="visibleSlug"
        :lang
        columns
      />
      <EmptyState v-else :tip="i18n.t('app.skill-empty-hint')" @click="emit('emptyClick')">
        <!-- States the fact without naming the globe menu, which isn't on
             screen here. -->
        <p class="empty-locale">
          <IconGlobe :size="14" aria-hidden="true" />
          {{ i18n.t('app.skill-locale-empty') }}
        </p>
      </EmptyState>
    </div>
  </div>
</template>

<style scoped>
.empty-locale {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: var(--spacing-sm) 0 0;
  font-size: 0.9rem;
  text-align: left;
  color: rgba(255, 255, 255, 0.4);
}
</style>
