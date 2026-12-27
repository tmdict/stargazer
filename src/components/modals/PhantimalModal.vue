<script setup lang="ts">
import { computed } from 'vue'

import BaseModal from './BaseModal.vue'
import SkillItemText from '@/components/skill/SkillItemText.vue'
import SkillLocaleMenu from '@/components/ui/SkillLocaleMenu.vue'
import { useModalSkillLocale } from '@/composables/useModalSkillLocale'
import type { PhantimalType } from '@/lib/types/phantimal'
import { useI18nStore } from '@/stores/i18n'
import { itemTextParts } from '@/utils/itemText'
import { phantimalDisplayName } from '@/utils/nameFormatting'
import { gameLabel } from '@/utils/skillLabels'
import { getSkillLanguage } from '@/utils/skillLocale'

interface Props {
  show: boolean
  phantimal: PhantimalType
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
}>()

const i18n = useI18nStore()

// The name and skill text follow the skill-text language, as in the skill
// modal; the faction and class chips are chrome, in the site language.
const { selected, applied, failed, apply } = useModalSkillLocale(() => props.show)

const text = computed(() =>
  applied.value ? getSkillLanguage(applied.value)?.phantimals[props.phantimal.name] : undefined,
)

const title = computed(
  () => text.value?.name || phantimalDisplayName(i18n.currentLocale, props.phantimal.name),
)
</script>

<template>
  <BaseModal :show :label="title" :locale-override="selected" @close="emit('close')">
    <template #header-buttons>
      <SkillLocaleMenu mode="select" :current="selected" @select="apply" />
    </template>

    <template #default>
      <h1 class="detail-title">{{ title }}</h1>
      <div class="meta-chips" :lang="i18n.currentLocale">
        <span class="meta-chip">{{ gameLabel(phantimal.faction, i18n.currentLocale) }}</span>
        <span class="meta-chip">{{ gameLabel(phantimal.class, i18n.currentLocale) }}</span>
      </div>

      <SkillItemText v-if="applied || failed" :parts="itemTextParts(text)" :failed />
    </template>
  </BaseModal>
</template>
