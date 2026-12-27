<script setup lang="ts">
import { computed } from 'vue'

import BaseModal from './BaseModal.vue'
import SkillDuelLink from '@/components/skill/SkillDuelLink.vue'
import SkillItemText from '@/components/skill/SkillItemText.vue'
import SkillLocaleMenu from '@/components/ui/SkillLocaleMenu.vue'
import { useModalDuelText } from '@/composables/useDuelText'
import { useModalSkillLocale } from '@/composables/useModalSkillLocale'
import { duelItemPart } from '@/lib/hd/interactions'
import type { HonorDuelItem } from '@/lib/types/honorDuel'
import { useI18nStore } from '@/stores/i18n'
import { duelItemName, equipmentTierLabel } from '@/utils/duelCatalog'
import { itemTextParts } from '@/utils/itemText'
import { gameLabel } from '@/utils/skillLabels'

const props = defineProps<{
  show: boolean
  item: HonorDuelItem
}>()
const emit = defineEmits<{
  close: []
}>()

const i18n = useI18nStore()

// The name and effect text follow the skill-text language, as in the skill
// modal; the tier chip is chrome, in the site language.
const { selected, applied, failed: localeFailed, apply } = useModalSkillLocale(() => props.show)
const { loaded, failed: textFailed } = useModalDuelText(() => props.show, applied)
const failed = computed(() => localeFailed.value || textFailed.value)

const text = computed(() => {
  const all = loaded.value?.text
  if (!all) return undefined
  return props.item.kind === 'equipment'
    ? all.equipment[props.item.item.name]
    : all.artifacts[props.item.item.name]
})

const title = computed(() => text.value?.name || duelItemName(props.item, i18n.currentLocale))

const tier = computed(() =>
  props.item.kind === 'equipment'
    ? equipmentTierLabel(props.item.item.tier, i18n.currentLocale)
    : gameLabel('duel-artifact', i18n.currentLocale),
)

const settled = computed(() => failed.value || loaded.value !== null)

const part = computed(() => duelItemPart(props.item.item.name))
</script>

<template>
  <BaseModal :show :label="title" :locale-override="selected" close-on-link @close="emit('close')">
    <template #header-buttons>
      <SkillLocaleMenu mode="select" :current="selected" @select="apply" />
    </template>

    <template #default>
      <h1 class="detail-title">{{ title }}</h1>
      <div class="meta-chips" :lang="i18n.currentLocale">
        <span class="meta-chip">{{ tier }}</span>
      </div>

      <template v-if="settled">
        <SkillItemText :parts="itemTextParts(text)" :failed />
        <SkillDuelLink v-if="part" :part :name="duelItemName(item, i18n.currentLocale)" />
      </template>
    </template>
  </BaseModal>
</template>
