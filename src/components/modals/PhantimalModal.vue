<script setup lang="ts">
import { computed } from 'vue'

import BaseModal from './BaseModal.vue'
import SkillItemDetails from '@/components/skill/SkillItemDetails.vue'
import SkillLocaleMenu from '@/components/ui/SkillLocaleMenu.vue'
import { useModalSkillLocale } from '@/composables/useModalSkillLocale'
import { skillItemPath } from '@/lib/skillKinds'
import type { PhantimalType } from '@/lib/types/phantimal'
import type { TagPick } from '@/lib/types/skill'
import { useI18nStore } from '@/stores/i18n'
import { itemTextParts } from '@/utils/itemText'
import { phantimalDisplayName } from '@/utils/nameFormatting'
import { gameLabel } from '@/utils/skillLabels'
import { getSkillLanguage } from '@/utils/skillLocale'

interface Props {
  show: boolean
  phantimal: PhantimalType
  initialChips?: readonly TagPick[]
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
  <BaseModal
    :show
    :label="title"
    :locale-override="selected"
    :link="skillItemPath(selected, 'phantimals', phantimal.name)"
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
        :slug="phantimal.name"
        :tags="phantimal.tags"
        :facts="
          [phantimal.faction, phantimal.class].map((key) => gameLabel(key, i18n.currentLocale))
        "
        :parts="applied ? itemTextParts(text) : null"
        :failed
        :initial-chips
      />
    </template>
  </BaseModal>
</template>
