<script setup lang="ts">
/* One hero card in an import review: the card as the screenshot shows it
   beside the hero it is taken for, whose name opens the review's hero
   picker, the paragon and refinement pills, and the card's state. A card that
   asks about one part of its reading has a button that confirms it. One that
   asks about several has a button for each, a settled part's shown as done in
   its place, and one more that confirms those left. Every edit is emitted for
   the import's plan to apply. */

import ImportCell from '@/components/import/ImportCell.vue'
import ImportCellState from '@/components/import/ImportCellState.vue'
import UpgradePill from '@/components/ui/UpgradePill.vue'
import { useUnitLabels } from '@/composables/useUnitLabels'
import type { UpgradeKind, UpgradeLevels } from '@/lib/characters/upgradeLevels'
import { levelReading, type CellState, type ReviewPart } from '@/lib/import/review'
import { useI18nStore } from '@/stores/i18n'

const props = defineProps<{
  card: string
  characterId: number | null
  paragon: number
  refinement: number
  state: CellState
  doubtful: readonly ReviewPart[]
  // Every part the card asks about, those since settled included.
  asked: readonly ReviewPart[]
  edited: boolean
  // The review's hero picker is open on this card.
  open: boolean
}>()

const emit = defineEmits<{
  pick: [event: MouseEvent]
  hero: [characterId: number]
  paragon: [level: number]
  refinement: [level: number]
}>()

// A tier picked is the one answer: the stars the picker fits to it are no answer,
// and stay asked wherever the reading does not settle them.
const setLevels = (next: UpgradeLevels): void => {
  if (next.paragon !== props.paragon) emit('paragon', next.paragon)
  else if (next.refinement !== props.refinement) emit('refinement', next.refinement)
}

const i18n = useI18nStore()
const { heroName, heroImage } = useUnitLabels()

const reading = (part: ReviewPart): string => {
  if (part === 'hero') return heroName(props.characterId)
  return levelReading(part, props[part], i18n.t)
}

const confirm = (part: ReviewPart): void => {
  if (part === 'paragon') emit('paragon', props.paragon)
  else if (part === 'refinement') emit('refinement', props.refinement)
  else if (props.characterId !== null) emit('hero', props.characterId)
}

// The level the cell shows, picked in the pill's picker, confirms it when asked.
const confirmHeld = (kind: UpgradeKind): void => {
  if (props.doubtful.includes(kind)) confirm(kind)
}
</script>

<template>
  <ImportCell :class="state" :card :portrait="characterId === null ? null : heroImage(characterId)">
    <template #name>
      <button type="button" class="cell-name" :class="{ open }" @click="emit('pick', $event)">
        {{ heroName(characterId) }}
      </button>
    </template>
    <template #meta>
      <UpgradePill
        :paragon
        :refinement
        editable
        keep-on-leave
        @levels="setLevels"
        @held="confirmHeld"
      />
      <ImportCellState v-if="state === 'none' || state === 'duplicate'" :state />
      <ImportCellState v-else-if="edited && !doubtful.length" state="edited" />
      <div v-if="doubtful.length" class="cell-confirm">
        <ImportCellState
          v-if="asked.length < 2"
          state="review"
          :reading="reading(doubtful[0]!)"
          @confirm="confirm(doubtful[0]!)"
        />
        <template v-else>
          <ImportCellState state="review" class="confirm-card" @confirm="doubtful.forEach(confirm)">
            {{ i18n.t('app.import-confirm-card') }}
          </ImportCellState>
          <ImportCellState
            v-for="part in asked"
            :key="part"
            :state="doubtful.includes(part) ? 'review' : 'done'"
            :reading="reading(part)"
            compact
            @confirm="confirm(part)"
          />
        </template>
      </div>
    </template>
  </ImportCell>
</template>

<style scoped>
.cell-confirm {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  flex-basis: 100%;
  min-width: 0;
}

.confirm-card {
  flex-basis: 100%;
}
</style>
