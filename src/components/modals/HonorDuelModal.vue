<script setup lang="ts">
import { computed } from 'vue'

import BaseModal from './BaseModal.vue'
import SkillDuelLink from '@/components/skill/SkillDuelLink.vue'
import SkillItemDetails from '@/components/skill/SkillItemDetails.vue'
import SkillLocaleMenu from '@/components/ui/SkillLocaleMenu.vue'
import { useModalDuelText } from '@/composables/useDuelText'
import { useModalSkillLocale } from '@/composables/useModalSkillLocale'
import { duelItemPart } from '@/lib/hd/interactions'
import { HONOR_DUEL_IN_PACK } from '@/lib/hd/pack'
import { skillItemPath } from '@/lib/skillKinds'
import type { HonorDuelItem } from '@/lib/types/honorDuel'
import type { TagPick } from '@/lib/types/skill'
import { useI18nStore } from '@/stores/i18n'
import { duelArtifactById, duelItemKind, duelItemName } from '@/utils/duelCatalog'
import { itemTextParts } from '@/utils/itemText'

const props = defineProps<{
  show: boolean
  item: HonorDuelItem
  initialChips?: readonly TagPick[]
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

const settled = computed(() => failed.value || loaded.value !== null)

// A switched-off artifact has no place on the page.
const link = computed(() => {
  const { kind, item } = props.item
  if (!HONOR_DUEL_IN_PACK || (kind === 'artifact' && !duelArtifactById(item.id))) return undefined
  return skillItemPath(
    selected.value,
    kind === 'artifact' ? 'hd-artifacts' : 'hd-equipment',
    item.name,
  )
})

const part = computed(() => duelItemPart(props.item.item.name))
</script>

<template>
  <BaseModal
    :show
    :label="title"
    :locale-override="selected"
    :link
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
        :slug="item.item.name"
        :tags="link ? item.item.tags : undefined"
        :facts="[duelItemKind(item, i18n.currentLocale)]"
        :parts="settled ? itemTextParts(text) : null"
        :failed
        :initial-chips
      >
        <SkillDuelLink
          v-if="settled && part"
          :part
          :name="duelItemName(item, i18n.currentLocale)"
        />
      </SkillItemDetails>
    </template>
  </BaseModal>
</template>
