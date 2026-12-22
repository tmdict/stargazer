<script lang="ts">
import type { SlFamily } from '@/lib/pvp/data/types'
import type { BoardDraw, BoardFormation } from '@/lib/pvp/generator/formation'
import type { SwapPreview } from '@/lib/pvp/generator/swapPreview'
import type { SlChoiceTeam } from '@/lib/pvp/generator/types'
import type { TeamModeKey, VariantMatch } from '@/lib/teams/modes'

// A chosen team as the page shows it, read off the data file once, with its
// board's formations.
export interface SlShownTeam
  extends Pick<SlChoiceTeam, 'comp' | 'games' | 'core' | 'flex' | 'pairs' | 'chance'>, BoardDraw {
  // The map's place in the set's type's list.
  map: number
  group: Pick<SlFamily, 'name' | 'core'> | null
  // The lineups the visit found the board's map does not take, for the debug
  // view.
  refused: number[][]
  // A swap tried on the board in the engine's formation or the recorded one,
  // null when the worker cannot answer.
  trySwap: (out: number[], into: number[], engineOn: boolean) => Promise<SwapPreview | null>
}

export interface SlShown {
  // The mode and maps the set was chosen for, null maps for the boards of the
  // Arena or Teams page.
  mode: TeamModeKey
  variant: VariantMatch
  chance: number
  // The chance of winning each number of maps, from none to all.
  odds: number[]
  teams: SlShownTeam[]
  // How many owned heroes the rules left out when the set was chosen, and the
  // lowest paragon it was chosen with.
  leftOut: { count: number; paragon: number }
  // The set as one encoded team with each board in the formation given, as
  // the page draws it and Open in Teams opens it.
  encode: (formations: readonly Pick<BoardFormation, 'units'>[]) => string
}

// The sentence on the heroes a Generate left out, empty when it left none.
export const leftOutSentence = (
  t: (key: string, vars?: Record<string, number>) => string,
  { count, paragon }: SlShown['leftOut'],
): string =>
  count ? t(count === 1 ? 'app.sl-left-out-one' : 'app.sl-left-out', { count, level: paragon }) : ''
</script>

<script setup lang="ts">
/* The chosen set: the explanation, Open in Teams and one column per board. */

import { computed, ref } from 'vue'

import SlExplanation from './SlExplanation.vue'
import SlMapColumn from './SlMapColumn.vue'
import ConfirmLabel from '@/components/ui/ConfirmLabel.vue'
import IconArrowUpRight from '@/components/ui/IconArrowUpRight.vue'
import IconHelpSmall from '@/components/ui/IconHelpSmall.vue'
import UpgradeIconText from '@/components/ui/UpgradeIconText.vue'
import { buffTilesOf, isModeListKey, modeBuffs } from '@/lib/mapModeLists'
import { shownFormation } from '@/lib/pvp/generator/formation'
import { teamPreviewBoards } from '@/lib/teams/preview'
import { useI18nStore } from '@/stores/i18n'
import { textGap } from '@/utils/skillLabels'

// data: the set encoded with each board as drawn. debug: every board with two
// formations gets the switch between them.
const { shown, data, openArmed, debug } = defineProps<{
  shown: SlShown
  data: string
  openArmed: boolean
  debug: boolean
}>()

const emit = defineEmits<{ open: [] }>()

// A board switched by hand, by index; one left alone shows the comparison's.
const engineOn = defineModel<(boolean | undefined)[]>('engineOn', { required: true })

const i18n = useI18nStore()
const boards = computed(() => teamPreviewBoards(data) ?? [])
// A board has buff tiles only on a mode's own map list.
const buffTiles = computed(() => {
  const { variant } = shown
  return boards.value.map((board) =>
    isModeListKey(variant) ? buffTilesOf(modeBuffs(variant, board.mapKey)) : [],
  )
})
const onEngine = computed(() =>
  shown.teams.map((team, index) => engineOn.value[index] ?? !team.showsPlayed),
)
const why = computed(() =>
  shown.teams.map((team, index) => shownFormation(team, onEngine.value[index]).why),
)
const switchBoard = (index: number, on: boolean): void => {
  const next = shown.teams.map((_, i) => engineOn.value[i])
  next[index] = on
  engineOn.value = next
}
const explaining = ref(false)
const oneBoard = computed(() => shown.teams.length === 1)

const dataLine = computed(() =>
  [i18n.t('app.sl-data-limit'), leftOutSentence(i18n.t, shown.leftOut)]
    .filter(Boolean)
    .join(textGap(i18n.currentLocale)),
)
</script>

<template>
  <section class="page-panel sl-band">
    <div class="sl-band-head">
      <span class="sl-actions">
        <button type="button" class="solid-btn sl-action secondary" @click="explaining = true">
          <IconHelpSmall :size="14" />
          {{ i18n.t('app.sl-explain') }}
        </button>
        <button
          type="button"
          class="solid-btn sl-action"
          :class="{ 'confirm-armed': openArmed }"
          :title="openArmed ? i18n.t('app.sl-open-replaces', { mode: shown.mode }) : undefined"
          @click="emit('open')"
        >
          <IconArrowUpRight :size="14" />
          <ConfirmLabel :armed="openArmed" :label="i18n.t('app.sl-open-in')" />
        </button>
      </span>
      <p class="sl-line sl-data-limit"><UpgradeIconText :text="dataLine" /></p>
    </div>
    <div class="sl-maps-box" :class="{ one: oneBoard }">
      <div class="sl-maps">
        <SlMapColumn
          v-for="(team, index) in shown.teams"
          :key="index"
          :team
          :board="boards[index]"
          :buff-tiles="buffTiles[index]"
          :why="why[index]"
          :engine-on="onEngine[index]"
          :debug
          @switch="switchBoard(index, $event)"
        />
      </div>
    </div>

    <SlExplanation :show="explaining" :shown @close="explaining = false" />
  </section>
</template>

<style scoped>
.sl-band {
  overflow: hidden;
}

.sl-maps-box {
  container-type: inline-size;
}

.sl-maps-box.one {
  max-width: 710px;
  margin-inline: auto;
}

.sl-band-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 16px;
  padding: 9px 18px;
  border-bottom: 1px solid var(--color-border-light);
}

.sl-band-head .sl-data-limit {
  margin-left: auto;
  text-align: right;
}

@media (max-width: 768px) {
  .sl-band-head .sl-data-limit {
    margin-left: 0;
    text-align: left;
  }
}

.sl-actions {
  display: inline-flex;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
}

.sl-maps {
  --sl-per-row: 5;
  --sl-gap: 24px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--sl-gap);
  padding: 24px 16px;
}

.sl-maps > * {
  flex: 0 0 calc((100% + var(--sl-gap)) / var(--sl-per-row) - var(--sl-gap));
}

@container (max-width: 1360px) {
  .sl-maps {
    --pt: 34px;
    --pt-gap: 8px;
  }
}

@container (max-width: 1170px) {
  .sl-maps {
    --sl-per-row: 3;
  }
}

@container (max-width: 710px) {
  .sl-maps {
    --pt: 40px;
    --pt-gap: 15px;
    --sl-aside-offset: 0;
    --sl-per-row: 1;
    row-gap: 32px;
  }
  .sl-maps > * {
    max-width: 420px;
  }
}

/* On a phone the teams stand in one row that scrolls sideways, with the edge of
   the next in view. */
@media (max-width: 768px) {
  .sl-maps {
    --sl-gap: 12px;
    flex-wrap: nowrap;
    justify-content: flex-start;
    padding: 18px 12px;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x proximity;
    scrollbar-width: none;
  }

  .sl-maps > * {
    flex-basis: 82%;
    margin-inline: auto;
    scroll-snap-align: center;
  }

  .sl-maps > :only-child {
    flex-basis: 100%;
  }
}
</style>
