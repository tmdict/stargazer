<script setup lang="ts">
import { computed } from 'vue'

import BaseModal from './BaseModal.vue'
import SkillItemText from '@/components/skill/SkillItemText.vue'
import SkillLocaleMenu from '@/components/ui/SkillLocaleMenu.vue'
import { useModalSkillLocale } from '@/composables/useModalSkillLocale'
import type { ArtifactType } from '@/lib/types/artifact'
import { useI18nStore } from '@/stores/i18n'
import { formatArtifactStats } from '@/utils/artifactStats'
import { itemTextParts } from '@/utils/itemText'
import { localizedDisplayName } from '@/utils/nameFormatting'
import { seasonName } from '@/utils/skillLabels'
import { getSkillLanguage } from '@/utils/skillLocale'

interface Props {
  show: boolean
  artifact: ArtifactType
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

const stats = computed(() => formatArtifactStats(props.artifact.stats, i18n.currentLocale))
</script>

<template>
  <BaseModal :show :label="title" :locale-override="selected" @close="emit('close')">
    <template #header-buttons>
      <SkillLocaleMenu mode="select" :current="selected" @select="apply" />
    </template>

    <template #default>
      <h1 class="detail-title">{{ title }}</h1>
      <div class="artifact-stats meta-chips" :lang="i18n.currentLocale">
        <span class="meta-chip stat-chip">{{
          seasonName(artifact.season, i18n.currentLocale)
        }}</span>
        <span v-for="stat in stats" :key="stat.key" class="meta-chip stat-chip">
          {{ stat.label }} <strong>{{ stat.value }}</strong>
        </span>
      </div>

      <SkillItemText v-if="applied || failed" :parts="itemTextParts(text)" :failed />
    </template>
  </BaseModal>
</template>

<style scoped>
.artifact-stats {
  padding-bottom: 16px;
  border-bottom: 2px solid var(--color-border-primary);
}

/* Doubled class outweighs the shared `.content .meta-chip` rule. */
.meta-chip.stat-chip {
  color: rgba(255, 255, 255, 0.7);
}

.stat-chip strong {
  color: #fff;
  font-weight: 600;
}
</style>
