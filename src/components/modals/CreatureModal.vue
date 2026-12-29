<script setup lang="ts">
import { computed, ref } from 'vue'

import BaseModal from './BaseModal.vue'
import SkillItemDetails from '@/components/skill/SkillItemDetails.vue'
import SkillKeywordTooltip from '@/components/skill/SkillKeywordTooltip.vue'
import SkillLocaleMenu from '@/components/ui/SkillLocaleMenu.vue'
import { useModalDuelText } from '@/composables/useDuelText'
import { useModalSkillLocale } from '@/composables/useModalSkillLocale'
import { skillItemPath } from '@/lib/skillKinds'
import type { CharacterType } from '@/lib/types/character'
import type { TagPick } from '@/lib/types/skill'
import { useI18nStore } from '@/stores/i18n'
import { itemTextParts } from '@/utils/itemText'
import { characterDisplayName } from '@/utils/nameFormatting'
import { gameLabel } from '@/utils/skillLabels'
import { getSkillLanguage } from '@/utils/skillLocale'
import { loadCreatureTags } from '@/utils/tagData'

const props = defineProps<{
  show: boolean
  creature: CharacterType
  initialChips?: readonly TagPick[]
}>()
const emit = defineEmits<{
  close: []
}>()

const i18n = useI18nStore()

// The name and skill text follow the skill-text language, as in the skill
// modal; the faction chip is chrome, in the site language.
const { selected, applied, failed: localeFailed, apply } = useModalSkillLocale(() => props.show)
const { loaded, failed: textFailed } = useModalDuelText(() => props.show, applied)
const failed = computed(() => localeFailed.value || textFailed.value)

const text = computed(() => loaded.value?.text?.creatures[props.creature.name])

const title = computed(() => text.value?.name || characterDisplayName(i18n.t, props.creature))

// The glossary of the text's own language: during a switch the text still
// shown is the previous language's.
const glossary = computed(() =>
  loaded.value ? getSkillLanguage(loaded.value.lang)?.glossary : undefined,
)
const skillsEl = ref<HTMLElement | null>(null)

const settled = computed(() => failed.value || loaded.value !== null)
</script>

<template>
  <BaseModal
    :show
    :label="title"
    :locale-override="selected"
    :link="skillItemPath(selected, 'hd-units', creature.name)"
    top-anchor
    close-on-link
    @close="emit('close')"
  >
    <template #header-buttons>
      <SkillLocaleMenu mode="select" :current="selected" @select="apply" />
    </template>

    <template #default>
      <div ref="skillsEl">
        <SkillItemDetails
          :title
          :slug="creature.name"
          :tags="loadCreatureTags(creature.name)"
          :facts="[gameLabel(creature.faction, i18n.currentLocale)]"
          :parts="settled ? itemTextParts(text) : null"
          :failed
          :initial-chips
        />
        <SkillKeywordTooltip
          v-if="loaded && glossary"
          :lang="loaded.lang"
          :glossary
          :container="skillsEl"
        />
      </div>
    </template>
  </BaseModal>
</template>
