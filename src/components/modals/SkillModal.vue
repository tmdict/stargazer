<script setup lang="ts">
import { computed, provide } from 'vue'

import BaseModal from './BaseModal.vue'
import SkillSections from '@/components/skill/SkillSections.vue'
import SkillLocaleMenu from '@/components/ui/SkillLocaleMenu.vue'
import { useModalSkillLocale } from '@/composables/useModalSkillLocale'
import { skillPath } from '@/lib/skillPath'
import type { LinkedSkill } from '@/lib/types/inspect'
import type { TagPick } from '@/lib/types/skill'
import { useI18nStore } from '@/stores/i18n'
import { ContentInModalKey } from '@/utils/contentMeta'
import { heroDisplayName } from '@/utils/skillLabels'
import { hasSkillLocale } from '@/utils/skillLocale'

interface Props {
  show: boolean
  skillName: string
  initialChips?: readonly TagPick[]
  linked?: LinkedSkill
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
}>()

const i18n = useI18nStore()

// Tell descendant content components they're embedded: suppresses page-level meta writes
provide(ContentInModalKey, true)

// Modal-local skill-text locale, seeded from the saved preference; `applied`
// gates rendering on the locale chunk being warm, and `failed` lets the
// sections render their own could-not-load line. The permalink follows
// `selected` (the user's choice, warm or not); the target page handles its
// own loading.
const { selected, applied, failed, apply } = useModalSkillLocale(() => props.show)

const hasLocaleData = computed(() => hasSkillLocale(props.skillName))
const label = computed(() => heroDisplayName(props.skillName, selected.value))
</script>

<template>
  <BaseModal
    :show
    :label
    :link="skillPath(selected, skillName)"
    :locale-override="selected"
    :top-anchor="true"
    close-on-link
    @close="emit('close')"
  >
    <template #header-buttons>
      <SkillLocaleMenu mode="select" :current="selected" @select="apply" />
    </template>
    <template #default>
      <SkillSections
        v-if="hasLocaleData && (applied || failed)"
        :slug="skillName"
        :lang="applied ?? selected"
        :initial-chips
        :linked
      />
      <div v-else-if="!hasLocaleData">{{ i18n.t('app.skill-not-found', { name: skillName }) }}</div>
    </template>
  </BaseModal>
</template>
