<script setup lang="ts">
/* The team-mode picker, each mode named by its number of maps. Each mode
   keeps its own persisted boards, so switching is lossless. */

import { computed } from 'vue'

import ChoicePicker from '@/components/ui/ChoicePicker.vue'
import { TEAM_MODE_ORDER, TEAM_MODES, type TeamModeKey } from '@/lib/teams/modes'
import type { AppLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { appKeyLabel } from '@/utils/skillLabels'

const { activeMode, lang } = defineProps<{
  activeMode: TeamModeKey
  // A picture of the picker names its options in the picture's language.
  lang?: AppLocale
}>()

const emit = defineEmits<{
  switchMode: [mode: TeamModeKey]
}>()

const i18n = useI18nStore()
const label = (key: string): string => (lang ? appKeyLabel(key, lang) : i18n.t(key))

const segments = computed(() =>
  TEAM_MODE_ORDER.map((key) => ({
    key,
    label: String(TEAM_MODES[key].boardCount),
    selected: activeMode === key,
  })),
)
</script>

<template>
  <ChoicePicker
    class="team-mode-picker"
    :segments
    :lead="label('app.maps')"
    :label="label('app.maps')"
    @select="emit('switchMode', $event)"
  />
</template>

<style scoped>
.team-mode-picker {
  --segment-inline-padding: 11px;
}
</style>
