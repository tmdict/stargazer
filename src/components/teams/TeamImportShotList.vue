<script setup lang="ts">
/* The dropped screenshots of one kind as cards (ImportShotCard), each with the
   map it fills (read from the strip, or from a formation shot's slot circles),
   the team a formation shot shows (read from its board), and the reading's
   state. Two cards on one map both turn red; the modal blocks Save as New on
   it. What else a screenshot's board needs is set in its review
   (TeamImportShotSettings). */

import ImportShotCard from '@/components/import/ImportShotCard.vue'
import TeamImportChoice, { type ChoiceOption } from '@/components/teams/TeamImportChoice.vue'
import type { ShotStatusView } from '@/components/import/shotStatus'
import { clashes, shownTeam } from '@/components/teams/teamShotStatus'
import { shotMapIndex, type ImportShot } from '@/composables/useTeamImport'
import { SIDES } from '@/lib/teams/teamImport'
import { teamLabelKey } from '@/lib/types/team'
import { useI18nStore } from '@/stores/i18n'

const { shots, mapCount } = defineProps<{
  shots: readonly ImportShot[]
  mapCount: number
  status: (shot: ImportShot) => ShotStatusView
}>()

const selectedId = defineModel<string | null>('selectedId', { required: true })

const emit = defineEmits<{
  setMap: [id: string, mapIndex: number | null]
  remove: [id: string]
}>()

const i18n = useI18nStore()

const mapOptions = (shot: ImportShot): ChoiceOption[] => {
  const mapIndex = shotMapIndex(shot, mapCount)
  const look = clashes(shot, shots, mapCount) ? 'clash' : undefined
  return Array.from({ length: mapCount }, (_, i) => ({
    label: String(i + 1),
    on: mapIndex === i,
    look,
  }))
}

const pickMap = (shot: ImportShot, index: number): void =>
  emit('setMap', shot.id, shotMapIndex(shot, mapCount) === index ? null : index)

const teamOptions = (shot: ImportShot): ChoiceOption[] =>
  SIDES.map((team) => ({
    label: i18n.t(teamLabelKey(team)),
    on: shownTeam(shot) === team,
    look: team,
  }))
</script>

<template>
  <div class="shot-list">
    <ImportShotCard
      v-for="shot in shots"
      :key="shot.id"
      :name="shot.name"
      :thumb="shot.thumb"
      :selected="shot.id === selectedId"
      :failed="shot.status === 'failed'"
      :status="status(shot)"
      @select="selectedId = shot.id"
      @remove="emit('remove', shot.id)"
    >
      <div class="shot-row">
        <span class="shot-label">{{ i18n.t('app.import-map') }}</span>
        <TeamImportChoice
          :label="i18n.t('app.import-map')"
          :options="mapOptions(shot)"
          @pick="pickMap(shot, $event)"
        />
      </div>
      <div v-if="shot.kind === 'formation'" class="shot-row">
        <span class="shot-label">{{ i18n.t('app.import-team') }}</span>
        <TeamImportChoice
          :label="i18n.t('app.import-team')"
          :options="teamOptions(shot)"
          disabled
        />
      </div>
    </ImportShotCard>
  </div>
</template>

<style scoped>
.shot-row {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.shot-label {
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--import-label);
}
</style>
