<script setup lang="ts">
/* Generate on the Arena and Teams: fills the ally side of every board on the
   page with the set the PvP team generator draws for those boards and the
   active roster, and links to the generator page on the same boards. On a
   phone (PageControls) the link is a row of the "more" menu, and `inMenu` puts
   Generate there too, where the page has another main action. */

import { computed, onScopeDispose, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'

import ControlButton from '@/components/ui/ControlButton.vue'
import DropdownRow from '@/components/ui/DropdownRow.vue'
import IconArrowUpRight from '@/components/ui/IconArrowUpRight.vue'
import IconSparkle from '@/components/ui/IconSparkle.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import { useArmedConfirm } from '@/composables/useArmedConfirm'
import { useFillSide } from '@/composables/useGeneratedSide'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import { useSlEngine } from '@/composables/useSlEngine'
import { useToast } from '@/composables/useToast'
import { getCharacterTeam } from '@/lib/characters/character'
import { SL_GENERATOR_PATH } from '@/lib/guide'
import { gridLayout } from '@/lib/mapLookup'
import { type MapLayout } from '@/lib/maps'
import type { GeneratorFrom } from '@/lib/pvp/generator/handover'
import { Team } from '@/lib/types/team'
import { useGameDataStore } from '@/stores/gameData'
import { useGrids } from '@/stores/grids'
import { useI18nStore } from '@/stores/i18n'
import { useRosters } from '@/stores/rosters'

const { from, inMenu = false } = defineProps<{ from: GeneratorFrom; inMenu?: boolean }>()

const generatorLink = computed(() => ({ path: SL_GENERATOR_PATH, state: { generatorFrom: from } }))

const gameData = useGameDataStore()
const grids = useGrids()
const i18n = useI18nStore()
const rosters = useRosters()
const { show, success, error } = useToast()
const fillSide = useFillSide()
const { armed, confirm, disarm } = useArmedConfirm()
// An armed press confirms only on the boards it was armed for, so a switch of
// mode, map or boards disarms it.
watch(
  [() => from, () => grids.contexts.map((ctx) => `${ctx.id}:${ctx.currentMap}`).join(' ')],
  disarm,
)
const { fill } = useSlEngine({ startOnMount: false })

type TipId = 'generate' | 'open'
const {
  anchor: tipTarget,
  payload: tip,
  onMouseEnter: showTip,
  onMouseLeave: hideTip,
} = useHoverTooltip<TipId>()

const tipText = computed((): string => {
  if (tip.value === 'open') return i18n.t('app.sl-open-generator-tip')
  return i18n.t(armed.value !== null ? 'app.confirm' : 'app.sl-generate-tip')
})

const busy = ref(false)
let live = true
onScopeDispose(() => {
  live = false
})

const boardLayouts = (): MapLayout[] =>
  grids.contexts.map((ctx) => gridLayout(ctx.grid, ctx.buffTiles))

// The format, maps, buff tiles and the ally side of every board, which a set
// is drawn for and replaces.
const boardsKey = (): string =>
  `${grids.nonSeasonal} ` +
  grids.contexts
    .map((ctx) => {
      const ally = [...ctx.placements]
        .filter(([hexId]) => getCharacterTeam(ctx.grid, hexId) === Team.ALLY)
        .sort(([a], [b]) => a - b)
      return `${gridLayout(ctx.grid).key}|${ctx.buffTiles.join(',')}|${ctx.artifacts.ally}|${ally.join(';')}`
    })
    .join(' ')

const generate = async (): Promise<void> => {
  if (busy.value) return
  if (grids.sideHasContent(Team.ALLY, 'all') && !confirm('generate')) return
  busy.value = true
  const layouts = boardLayouts()
  const pressed = boardsKey()
  const roster = rosters.active
  const rosterName = roster?.name ?? i18n.t('app.all-heroes')
  try {
    // A worker takes plain data only, and a roster kept in memory when storage
    // fails holds its levels as reactive objects.
    const levels = roster
      ? Object.fromEntries(Object.entries(roster.heroes).map(([id, attrs]) => [id, { ...attrs }]))
      : null
    const team = await fill(levels, layouts, grids.nonSeasonal)
    if (!live) return
    // The set was drawn for the boards as they stood at the press, so it never
    // replaces a side placed or loaded during the wait.
    if (boardsKey() !== pressed) {
      show(i18n.t('app.sl-boards-changed'), 'info')
      return
    }
    if (team === null) {
      error(
        layouts.length === 1
          ? i18n.t('app.sl-no-team')
          : i18n.t('app.sl-no-set', { count: layouts.length }),
      )
      return
    }
    if (fillSide(team)) success(i18n.t('app.sl-filled', { roster: rosterName }))
  } catch {
    if (live) error(i18n.t('app.sl-load-failed'))
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <span v-if="!gameData.loadFailed" class="generate">
    <!-- The button mounts after the controls beside it, and stands before them. -->
    <PageControlsItem
      :place="inMenu ? 'more' : 'bar'"
      :order="inMenu ? -2 : -1"
      v-slot="{ placed }"
    >
      <ControlButton
        class="generate-btn"
        :class="{ 'generate-main': !placed }"
        solid
        with-icon
        :icon-only="!placed"
        :label="i18n.t('app.sl-generate')"
        :armed="armed !== null"
        :aria-busy="busy"
        @click="generate"
        @mouseenter="showTip($event, 'generate')"
        @mouseleave="hideTip"
      >
        <template #icon>
          <IconSparkle :size="20" class="btn-icon generate-sparkle" aria-hidden="true" />
        </template>
      </ControlButton>
    </PageControlsItem>
    <PageControlsItem place="more" :order="-1" v-slot="{ placed }">
      <DropdownRow v-if="placed" :to="generatorLink" :label="i18n.t('app.sl-open-generator')" />
      <RouterLink
        v-else
        :to="generatorLink"
        class="control-btn generate-btn generate-open"
        :aria-label="i18n.t('app.sl-open-generator')"
        @mouseenter="showTip($event, 'open')"
        @mouseleave="hideTip"
      >
        <IconArrowUpRight :size="14" class="btn-icon" aria-hidden="true" />
      </RouterLink>
    </PageControlsItem>
    <TooltipPopup v-if="tip && tipTarget" :target-element="tipTarget">
      <template #content>{{ tipText }}</template>
    </TooltipPopup>
  </span>
</template>

<style scoped>
.generate {
  display: inline-flex;
  flex-shrink: 0;
}

.generate .control-btn {
  border-width: 1px;
}

.generate-main {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.generate-open {
  margin-left: 1px;
  padding-left: 7px;
  padding-right: 7px;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  text-decoration: none;
}
</style>
