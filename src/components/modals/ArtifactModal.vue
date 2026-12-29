<script setup lang="ts">
import { computed } from 'vue'

import BaseModal from './BaseModal.vue'
import SkillItemDetails from '@/components/skill/SkillItemDetails.vue'
import SkillLocaleMenu from '@/components/ui/SkillLocaleMenu.vue'
import { useModalSkillLocale } from '@/composables/useModalSkillLocale'
import { skillItemPath } from '@/lib/skillKinds'
import type { ArtifactType } from '@/lib/types/artifact'
import type { TagPick } from '@/lib/types/skill'
import { useI18nStore } from '@/stores/i18n'
import { formatArtifactStats } from '@/utils/artifactStats'
import { itemTextParts } from '@/utils/itemText'
import { localizedDisplayName } from '@/utils/nameFormatting'
import { seasonName } from '@/utils/skillLabels'
import { getSkillLanguage } from '@/utils/skillLocale'

interface Props {
  show: boolean
  artifact: ArtifactType
  initialChips?: readonly TagPick[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
}>()

const i18n = useI18nStore()

// The name and effect text follow the skill-text language, as in the skill
// modal; the season and stat chips are chrome, in the site language.
const { selected, applied, failed, apply } = useModalSkillLocale(() => props.show)

const text = computed(() =>
  applied.value ? getSkillLanguage(applied.value)?.artifacts[props.artifact.name] : undefined,
)

const title = computed(
  () => text.value?.name || localizedDisplayName(i18n.t, 'artifact', props.artifact.name),
)

const facts = computed(() => [
  seasonName(props.artifact.season, i18n.currentLocale),
  ...formatArtifactStats(props.artifact.stats, i18n.currentLocale).map(
    ({ label, value }) => `${label} ${value}`,
  ),
])
</script>

<template>
  <BaseModal
    :show
    :label="title"
    :locale-override="selected"
    :link="skillItemPath(selected, 'artifacts', artifact.name)"
    top-anchor
    close-on-link
    @close="emit('close')"
  >
    <template #header-buttons>
      <SkillLocaleMenu mode="select" :current="selected" @select="apply" />
    </template>

    <template #default>
      <SkillItemDetails
        :title
        :slug="artifact.name"
        :tags="artifact.tags"
        :facts
        :parts="applied ? itemTextParts(text) : null"
        :failed
        :initial-chips
      />
    </template>
  </BaseModal>
</template>
