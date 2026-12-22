<script setup lang="ts">
/* What the open screenshot sets for its board, over its review: the map preset
   the board stands on, which any screenshot of the board can change, and a
   result shot's winner (read from the Ally tab). A screenshot whose card says
   more than what is left to check says it here too. */

import { computed } from 'vue'

import TeamImportChoice, { type ChoiceOption } from '@/components/teams/TeamImportChoice.vue'
import TeamImportMapPicker from '@/components/teams/TeamImportMapPicker.vue'
import type { TeamShotStatus } from '@/components/teams/teamShotStatus'
import { shotWinner, type ImportShot } from '@/composables/useTeamImport'
import { SIDES } from '@/lib/teams/teamImport'
import { teamLabelKey, type Team } from '@/lib/types/team'
import { useI18nStore } from '@/stores/i18n'

const { shot, status } = defineProps<{
  shot: ImportShot
  // Null while the screenshot has no board.
  boardMap: string | null
  status: TeamShotStatus
}>()

const emit = defineEmits<{
  setBoardMap: [id: string, map: string]
  setWinner: [id: string, winner: Team | null]
}>()

const i18n = useI18nStore()

const winners = computed((): ChoiceOption[] =>
  SIDES.map((team) => ({
    label: i18n.t(teamLabelKey(team)),
    on: shotWinner(shot) === team,
    look: team,
  })),
)

const pickWinner = (index: number): void => {
  const team = SIDES[index]!
  emit('setWinner', shot.id, shotWinner(shot) === team ? null : team)
}

const message = computed(() =>
  status.tone === 'done' || status.count !== undefined ? null : status.text,
)
</script>

<template>
  <div class="settings">
    <div v-if="shot.reading && boardMap" class="setting">
      <span class="field-label">{{ i18n.t('app.import-board-map') }}</span>
      <TeamImportMapPicker
        class="setting-control"
        :map="boardMap"
        @select="emit('setBoardMap', shot.id, $event)"
      />
    </div>
    <div v-if="shot.reading && shot.kind === 'result'" class="setting">
      <span class="field-label">{{ i18n.t('app.import-winner') }}</span>
      <TeamImportChoice
        class="setting-control"
        :label="i18n.t('app.import-winner')"
        :options="winners"
        @pick="pickWinner"
      />
    </div>
    <span v-if="message" class="message" :class="status.tone">{{ message }}</span>
  </div>
</template>

<style scoped>
.settings {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-sm) var(--spacing-lg);
  font-size: 0.78rem;
}

.settings:empty {
  display: none;
}

.setting {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px var(--spacing-sm);
}

.setting-control {
  width: 160px;
}

.message {
  color: var(--import-text-dim);
}

.message.warn {
  color: var(--import-warn);
}

.message.error {
  color: var(--import-bad);
}

@media (max-width: 480px) {
  .setting {
    flex: 1 1 0;
    min-width: 120px;
  }

  .setting-control {
    width: 100%;
  }
}
</style>
