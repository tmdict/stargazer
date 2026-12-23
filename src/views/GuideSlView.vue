<script setup lang="ts">
/* The PvP team generator: for the heroes and levels a visitor picks, the set
   of recorded teams, one per board and no hero twice, with the best chance to
   win a match (lib/pvp), chosen in the Supreme League worker (useSlEngine)
   so the page stays responsive. The boards are a Teams mode on one of its map
   lists, picked as on the Teams page, or the boards of the Arena or Teams page
   where they match no list. Open in Teams opens the set on the Teams page as a
   new team, and the boards of the page Generate's ↗ opened this one from
   (lib/pvp/generator/handover) are drawn on arrival. The picker edits the
   active roster, or under All heroes a draft (useSlRoster). The set is chosen
   only on Generate and stays as it is while the selection, the mode or the
   maps change. A board draws the formation of its team's recorded game where
   the team was recorded on its map, and the engine's elsewhere; the engine's
   formations of the recorded boards, which their switches show, are worked
   out in the worker once the set is drawn.
   The page is pre-rendered with its heading alone: the picker and the set
   follow the visitor's rosters, which the browser holds, so they are drawn
   after mount. */

import {
  computed,
  nextTick,
  onMounted,
  onScopeDispose,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import { useRoute, useRouter } from 'vue-router'

import SlAbout from '@/components/guide/sl/SlAbout.vue'
import SlBar, { type MapsChoice } from '@/components/guide/sl/SlBar.vue'
import SlHead from '@/components/guide/sl/SlHead.vue'
import SlResult, {
  leftOutSentence,
  type SlShown,
  type SlShownTeam,
} from '@/components/guide/sl/SlResult.vue'
import RosterEditor from '@/components/RosterEditor.vue'
import BottomSheet from '@/components/ui/BottomSheet.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconAlertSmall from '@/components/ui/IconAlertSmall.vue'
import PageControls from '@/components/ui/PageControls.vue'
import UpgradeIconText from '@/components/ui/UpgradeIconText.vue'
import { useSlFile } from '@/components/guide/sl/useSlFile'
import { useSlRoster } from '@/components/guide/sl/useSlRoster'
import { useArmedConfirm } from '@/composables/useArmedConfirm'
import { holdsUnsavedBoards, readSavedBoards } from '@/composables/useGridPersistence'
import { useToast } from '@/composables/useToast'
import type { AttrRecord } from '@/lib/characters/attributes'
import { tilesLayout } from '@/lib/mapLookup'
import { isModeListKey, modeLayout } from '@/lib/mapModeLists'
import type { MapLayout } from '@/lib/maps'
import type { SlData } from '@/lib/pvp/data/types'
import { shownFormation } from '@/lib/pvp/generator/formation'
import { generatorMode, isGeneratorFrom, type GeneratorFrom } from '@/lib/pvp/generator/handover'
import { slPicks } from '@/lib/pvp/generator/picks'
import { layoutBoards, slBoards, type SlBoard } from '@/lib/pvp/generator/setType'
import type { SwapPreview } from '@/lib/pvp/generator/swapPreview'
import { slTeamData } from '@/lib/pvp/generator/team'
import type { SlPick } from '@/lib/pvp/generator/types'
import { belowParagon, PVP_RULES, type LeaveOutRule } from '@/lib/pvp/leaveOut'
import {
  DEFAULT_TEAM_MODE,
  DEFAULT_VARIANT,
  matchVariant,
  TEAM_MODE_ORDER,
  TEAM_MODES,
  variantMaps,
  variantsForMode,
  type TeamModeKey,
  type TeamVariantChoice,
  type VariantMatch,
} from '@/lib/teams/modes'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { useRosters } from '@/stores/rosters'
import { setupSlContentMeta } from '@/utils/contentMeta'
import { textGap } from '@/utils/skillLabels'

import '@/components/guide/sl/sl.css'
import '@/styles/content.css'

const i18n = useI18nStore()
setupSlContentMeta(computed(() => i18n.currentLocale))

const gameData = useGameDataStore()
const {
  file: slFile,
  engine: { generate: generateSet, place: placeSet, swap: previewSwap },
  heading,
  locked,
  mounted,
  heroes,
  ready,
  waiting,
  loadFailed,
  busy,
  run,
} = useSlFile()
const rosters = useRosters()
const router = useRouter()
// The debug view (?tab=debug) puts a switch between a board's two formations on
// every board that has both, with their scores.
const route = useRoute()
const debug = computed(() => route.query.tab === 'debug')
const { show } = useToast()

const aboutOpen = ref(false)
// The phone sheet holding the roster: open over the empty page, closed by
// Generate so the boards show and by a failed load so its note shows.
const sheetExpanded = ref(false)
watch(loadFailed, (failed) => {
  if (failed) sheetExpanded.value = false
})

const { levels, edit, dirty, saveRoster, exportShown, report } = useSlRoster(heroes, locked)

const armedConfirm = useArmedConfirm()

// The saved boards of a page whose mode is the one on screen: the Arena's one
// board in 1v1, the Teams page's boards of each mode.
interface PageBoards {
  page: GeneratorFrom
  layouts: MapLayout[]
  // The list they match; null when they match none, which makes them a choice.
  match: VariantMatch
}
const PAGES: GeneratorFrom[] = ['arena', ...TEAM_MODE_ORDER]
const readPageBoards = (mode: TeamModeKey): PageBoards[] =>
  PAGES.filter((page) => generatorMode(page) === mode).flatMap((page) => {
    const boards = readSavedBoards(page)
    if (!boards?.length) return []
    const layouts = boards.map((board) => tilesLayout(board.t ?? []))
    const match = matchVariant(
      mode,
      layouts.map((layout) => layout.key),
    )
    return [{ page, layouts, match }]
  })
// Read when the page opens and on each switch of mode, so the choices follow
// those boards as they are then. Shallow, since the layouts are posted to the
// worker, which takes no proxies.
const pageBoards = shallowRef<PageBoards[]>([])
const offeredPages = computed(() =>
  pageBoards.value.flatMap((own) => (own.match === null ? [own.page] : [])),
)
// The page Generate's ↗ came from.
let arrived: GeneratorFrom | null = null

const mode = ref<TeamModeKey>(DEFAULT_TEAM_MODE)
const maps = ref<MapsChoice>(TEAM_MODES[DEFAULT_TEAM_MODE].initialVariant ?? DEFAULT_VARIANT)
const variant = computed((): VariantMatch => (isGeneratorFrom(maps.value) ? null : maps.value))

// A mode opens on its usual list, or on the boards of the page Generate's ↗
// came from when they are of that mode.
const openMode = (next: TeamModeKey): void => {
  pageBoards.value = readPageBoards(next)
  const own = pageBoards.value.find((boards) => boards.page === arrived)
  maps.value = own ? (own.match ?? own.page) : (TEAM_MODES[next].initialVariant ?? DEFAULT_VARIANT)
}
// The list picked by hand, which a switch of mode keeps while the new mode has
// it. A list a mode opened on is not one, or a mode without the picked list
// would hand its own to the next. null after a pick of a page's boards.
let pickedList: TeamVariantChoice | null = null
const pickMaps = (choice: MapsChoice): void => {
  maps.value = choice
  pickedList = isGeneratorFrom(choice) ? null : choice
}
watch(mode, (next) => {
  openMode(next)
  const offered =
    pickedList === DEFAULT_VARIANT || variantsForMode(next).some((list) => list.key === pickedList)
  if (pickedList !== null && offered) maps.value = pickedList
})

const boardsFor = (file: SlData): SlBoard[] => {
  const own = pageBoards.value.find((boards) => boards.page === maps.value)
  if (own) return layoutBoards(file, own.layouts)
  const list = variant.value ?? DEFAULT_VARIANT
  const keys = variantMaps(mode.value, list)
  return isModeListKey(list)
    ? layoutBoards(
        file,
        keys.map((key) => modeLayout(list, key)!),
      )
    : slBoards(file, keys)
}

const shown = ref<SlShown | null>(null)
// The boards switched by hand to the engine's formation or the recorded one,
// by index, which only the debug view's switches set.
const engineOn = ref<(boolean | undefined)[]>([])
const drawn = computed(
  () =>
    shown.value &&
    shown.value.encode(
      shown.value.teams.map((team, index) => shownFormation(team, engineOn.value[index])),
    ),
)
// How many teams the last Generate could not make, the heroes its rules left
// out, and whether a lower paragon would have brought in more; null when it
// made them.
const noSet = ref<{
  teams: number
  leftOut: SlShown['leftOut']
  lowerHelps: boolean
} | null>(null)
// What the notice says: that no teams came out, then why and what would help.
const noSetNotice = computed(() => {
  const none = noSet.value
  return (
    none && {
      title:
        none.teams === 1
          ? i18n.t('app.sl-no-team')
          : i18n.t('app.sl-no-set', { count: none.teams }),
      detail: [
        leftOutSentence(i18n.t, none.leftOut),
        none.lowerHelps ? i18n.t('app.sl-lower-paragon') : '',
      ]
        .filter(Boolean)
        .join(textGap(i18n.currentLocale)),
    }
  )
})
// Said once each time the page opens: a Supreme League map has no recorded
// teams yet.
let newMapsTold = false
const resultEl = useTemplateRef<HTMLElement>('result')

// The lowest paragon a team may field, back to 0+ on each visit.
const lowestParagon = ref(0)

const picksOf = (
  levels: Record<string, AttrRecord>,
  rules: readonly LeaveOutRule[] = [...PVP_RULES, belowParagon(lowestParagon.value)],
): SlPick[] =>
  slPicks(levels, (id) => gameData.getCharacterById(id)?.faction, locked.value.ids, rules)

// A run left behind by leaving the page must not show its message on the next one.
let live = true
onScopeDispose(() => {
  live = false
})

const generate = async (): Promise<void> => {
  const file = slFile()
  if (!file) return
  sheetExpanded.value = false
  await run(
    async () => {
      const picks = picksOf(levels.value)
      // Counted against every hero the picks could hold, so a hero the game
      // data does not know is never counted as left out.
      const leftOut = {
        count: picksOf(levels.value, []).length - picks.length,
        paragon: lowestParagon.value,
      }
      const lowerHelps = picksOf(levels.value, PVP_RULES).length > picks.length
      const chosenFor = { mode: mode.value, variant: variant.value }
      const boards = boardsFor(file)
      const { set, refused } = await generateSet(picks, boards)
      if (!live) return
      const draws = set ? await placeSet(set, boards) : []
      if (!live) return
      // Each swap is tried once per set and formation, when first shown.
      const tried = new Map<string, Promise<SwapPreview | null>>()
      const teams = (set?.teams ?? []).map((t, index): SlShownTeam => {
        const board = boards[index]!
        const family = t.family === null ? null : file.families[t.family]!
        return {
          map: board.map,
          group: family && { name: family.name, core: family.core },
          comp: t.comp,
          games: t.games,
          core: t.core,
          flex: t.flex,
          pairs: t.pairs,
          chance: t.chance,
          refused: refused[index]!,
          ...draws[index]!,
          trySwap: (out: number[], into: number[], engineOn: boolean) => {
            const key = `${index}|${engineOn}|${out.join()}|${into.join()}`
            let found = tried.get(key)
            if (!found) {
              // Copies, since the page's reactive lists cannot be posted to the worker.
              const units = shownFormation(teams[index]!, engineOn).units.map(
                ([hexId, unit]): [number, number] => [hexId, unit],
              )
              const swap = { board, team: t, units, out: [...out], into: [...into] }
              found = previewSwap(swap).catch(() => {
                tried.delete(key)
                return null
              })
              tried.set(key, found)
            }
            return found
          },
        }
      })
      engineOn.value = []
      shown.value = set && {
        ...chosenFor,
        chance: set.chance,
        odds: set.odds,
        teams,
        leftOut,
        encode: (formations) => slTeamData(file, set, picks, boards, formations),
      }
      noSet.value = set ? null : { teams: boards.length, leftOut, lowerHelps }
      if (
        set &&
        !newMapsTold &&
        chosenFor.variant === 'sl' &&
        boards.some((b) => b.source === null)
      ) {
        newMapsTold = true
        show(i18n.t('app.sl-new-maps'), 'info', 6000)
      }
    },
    () => {
      shown.value = null
      noSet.value = null
    },
  )
  await nextTick()
  resultEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// Open in Teams replaces the Teams page's boards of the set's mode with a new
// team, so boards there holding work no saved team keeps take a second press.
// Scoped to the mode, so a press armed for one mode's boards can never confirm
// another's.
const openKey = (mode: TeamModeKey): string => `open:${mode}`
const openArmed = computed(
  () => !!shown.value && armedConfirm.armed.value === openKey(shown.value.mode),
)
const open = (): void => {
  if (!shown.value || !drawn.value) return
  const { mode } = shown.value
  if (holdsUnsavedBoards(mode) && !armedConfirm.confirm(openKey(mode))) {
    show(i18n.t('app.sl-open-replaces', { mode }), 'info')
    return
  }
  void router.push({ path: '/teams', state: { generatedSide: drawn.value } })
}

// Opened through Generate's ↗: the page opens on that page's mode and boards
// and draws their set as soon as it can. The note stays in the history entry,
// so a reload reads the boards again.
const drawOnArrival = ref(false)
onMounted(() => {
  const from: unknown = history.state?.generatorFrom
  if (isGeneratorFrom(from) && readSavedBoards(from)?.length) {
    arrived = from
    mode.value = generatorMode(from)
    drawOnArrival.value = true
  }
  openMode(mode.value)
})
watch([ready, drawOnArrival], ([isReady, draw]) => {
  if (!isReady || !draw) return
  drawOnArrival.value = false
  void generate()
})

// On phones Generate's label is in the sheet, which is closed during a run and
// while a set drawn on arrival loads, so the empty page says what the label
// would. `waiting` leaves out the page's own read of the data file, which a
// set drawn on arrival also waits for.
const emptyTip = computed(() =>
  i18n.t(
    busy.value
      ? 'app.sl-generating'
      : waiting.value || drawOnArrival.value
        ? 'app.sl-getting-ready'
        : 'app.sl-empty-hint',
  ),
)
</script>

<template>
  <main class="tool-page sl-page sheet-page">
    <!-- On the page background, which is dark in both looks. -->
    <div class="sl-top page-text" data-theme="dark">
      <SlHead
        :title="i18n.t('app.sl-title')"
        beta
        :records="heading"
        rules
        @about="aboutOpen = true"
      />
      <p v-if="heading?.retired" class="sl-line sl-note">
        {{ i18n.t('app.sl-previous-season') }}
      </p>
      <p v-if="loadFailed" class="sl-line sl-note">
        {{ i18n.t('app.sl-load-failed') }}
      </p>
    </div>
    <SlAbout
      v-if="heading"
      :show="aboutOpen"
      page="sl"
      :date="heading.date"
      :seasons="heading.seasons"
      @close="aboutOpen = false"
    />

    <div v-if="mounted" ref="result" class="sl-result-slot dark-content" data-theme="dark">
      <SlResult
        v-if="shown && drawn"
        v-model:engine-on="engineOn"
        :debug
        :shown
        :data="drawn"
        :open-armed
        @open="open"
      />
      <div v-else-if="noSetNotice" class="page-text" :class="{ 'sl-outdated': busy }">
        <div class="sl-none" role="status">
          <IconAlertSmall :size="20" class="sl-none-mark" aria-hidden="true" />
          <div>
            <p class="sl-none-title">{{ noSetNotice.title }}</p>
            <p v-if="noSetNotice.detail" class="sl-none-detail">
              <UpgradeIconText :text="noSetNotice.detail" />
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Phones only: on wider screens the roster sits on the page, so an empty
         page needs no hint. During a run it also stands in for the last run's
         line, which phones hide until the new result. -->
    <div v-if="mounted && !shown && (busy || (!noSet && !loadFailed))" class="sl-empty page-panel">
      <div class="content">
        <EmptyState :tip="emptyTip" @click="sheetExpanded = true" />
      </div>
    </div>

    <!-- Closed at the start over a set drawn on arrival. The data loads after
         mount, so drawOnArrival still holds when the sheet first renders. -->
    <BottomSheet
      v-if="mounted"
      v-model:expanded="sheetExpanded"
      :initial-expanded="!drawOnArrival"
      :desktop-rail="false"
      flush
    >
      <div v-scroll-chain class="sl-picker">
        <PageControls>
          <SlBar
            v-model:mode="mode"
            v-model:lowest-paragon="lowestParagon"
            :maps
            @update:maps="pickMaps"
            :pages="offeredPages"
            :busy
            :ready
            :waiting
            :dirty
            :new-name="rosters.nextName"
            :export-file="rosters.active ? undefined : exportShown"
            @generate="generate"
            @save-roster="saveRoster"
          />
          <RosterEditor
            :heroes
            :levels
            :source-key="rosters.activeId"
            :armed-confirm
            :locked
            hide-mechanics
            @edit="edit"
            @settle="rosters.active && report()"
          />
        </PageControls>
      </div>
    </BottomSheet>
  </main>
</template>

<style scoped>
.sl-result-slot {
  margin: 4px 0;
  line-height: 1.7;
  color: var(--color-text-primary);
  scroll-margin-top: var(--spacing-lg);
}

.sl-result-slot:empty {
  display: none;
}

.sl-none {
  display: flex;
  gap: var(--spacing-md);
  align-items: flex-start;
  padding: var(--spacing-md) var(--spacing-lg);
  background: var(--color-warning-bg);
  border: 1px solid var(--color-warning);
  border-radius: var(--radius-medium);
  line-height: 1.5;
}

.sl-none-mark {
  flex: none;
  margin-top: 2px;
  color: var(--color-warning);
}

.sl-none-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-primary);
}

.sl-none-detail {
  margin: var(--spacing-xs) 0 0;
  font-size: 14px;
  color: var(--color-text-secondary);
}

@media (min-width: 769px) {
  .sl-empty {
    display: none;
  }
}

.sl-picker {
  --dock-scale: var(--roster-dock-scale);
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 14px 16px 16px;
}

@media (max-width: 768px) {
  .sl-outdated {
    display: none;
  }

  .sl-picker {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    gap: var(--picker-row-gap);
    padding: 0;
  }
}
</style>
