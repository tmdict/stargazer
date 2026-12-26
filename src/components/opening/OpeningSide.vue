<script setup lang="ts">
/* Which side attacks, and so acts first. */

import { computed } from 'vue'

import SegmentedPicker from '@/components/ui/SegmentedPicker.vue'
import { Team, teamLabelKey } from '@/lib/types/team'
import { useI18nStore } from '@/stores/i18n'
import { useOpeningStore } from '@/stores/opening'
import { openingText } from '@/utils/openingText'

const i18n = useI18nStore()
const store = useOpeningStore()

const SIDES = [
  { key: 'ally', team: Team.ALLY, tip: 'ally-first' },
  { key: 'enemy', team: Team.ENEMY, tip: 'enemy-first' },
] as const

const segments = computed(() =>
  SIDES.map(({ key, team, tip }) => ({
    key,
    label: i18n.t(teamLabelKey(team)),
    selected: store.attacker === team,
    tip: openingText(tip, i18n.currentLocale),
  })),
)
const pick = (picked: string): void => {
  store.attacker = SIDES.find(({ key }) => key === picked)!.team
}
</script>

<template>
  <SegmentedPicker
    small
    :segments
    :aria-label="openingText('attacking-side', i18n.currentLocale)"
    @select="pick"
  />
</template>
