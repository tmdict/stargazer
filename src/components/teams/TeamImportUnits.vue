<script setup lang="ts">
/* A formation shot's units in its review grid: each portrait as the shot
   shows it, its tile, and the unit it is taken for, picked from the units its
   side can field, and from every hero while the portraits alone name the
   side's heroes, over two numbered boards, the screenshot's and the side as
   it will be placed, so a tile can be checked against both. A portrait on the
   screenshot opens its unit's choices too, the reading to confirm first, so a
   unit is checked without scrolling to its card. The units it misses are
   listed after, each placed on one of the side's free tiles as on a replay
   frame (useTilePlacing).
   Every edit is an override on the shot; nothing here touches a board. */

import { computed, ref, useId } from 'vue'

import ImportCell from '@/components/import/ImportCell.vue'
import ImportCellGrid from '@/components/import/ImportCellGrid.vue'
import ImportCellState from '@/components/import/ImportCellState.vue'
import ImportHeroPicker from '@/components/import/ImportHeroPicker.vue'
import ImportSideHead from '@/components/import/ImportSideHead.vue'
import TeamImportNextBadge from '@/components/teams/TeamImportNextBadge.vue'
import TeamImportPlaceCount from '@/components/teams/TeamImportPlaceCount.vue'
import TeamImportPlaced from '@/components/teams/TeamImportPlaced.vue'
import TeamImportTile, { tileOutline } from '@/components/teams/TeamImportTile.vue'
import TeamImportTileBox from '@/components/teams/TeamImportTileBox.vue'
import TeamImportTileMark, { ringWidth } from '@/components/teams/TeamImportTileMark.vue'
import TeamImportTileNumber from '@/components/teams/TeamImportTileNumber.vue'
import TeamImportTilePicker from '@/components/teams/TeamImportTilePicker.vue'
import DropdownSelect, { type DropdownItem } from '@/components/ui/DropdownSelect.vue'
import { missingPlacing, type FormationUnits, type ImportShot } from '@/composables/useTeamImport'
import { useTilePlacing, type PickerItem, type TilePicker } from '@/composables/useTilePlacing'
import { useUnitLabels } from '@/composables/useUnitLabels'
import { isBaseHeroId } from '@/lib/characters/character'
import { BOARD_HEXES, hexCentre, hexCorners } from '@/lib/import/screens/formation/board'
import { RING_RADIUS, RING_RISE } from '@/lib/import/screens/formation/layout'
import { isFormationReading } from '@/lib/import/screens/formation/types'
import { deploymentTiles } from '@/lib/maps'
import { heroesPickedAway, portraitOptions, type UnitAssignment } from '@/lib/teams/formationImport'
import { Team, teamLabelKey } from '@/lib/types/team'
import { useI18nStore } from '@/stores/i18n'
import { clickOnKey } from '@/utils/keyboard'

const { shot, units } = defineProps<{
  shot: ImportShot
  units: FormationUnits
}>()

const emit = defineEmits<{
  setUnit: [id: string, index: number, unitId: number | null]
  setPick: [id: string, side: Team, hexId: number, unitId: number | null]
}>()

const i18n = useI18nStore()
const { unitName, unitImage } = useUnitLabels()
const svgId = useId()

// ---------- units ----------

interface UnitView {
  index: number
  unitId: number | null
  state: UnitAssignment['state']
  edited: boolean
  tile: number
  card: string
  items: DropdownItem[]
}

// The units a portrait may be taken for.
const unitChoices = (index: number): number[] => {
  const reading = shot.reading
  if (!reading || !isFormationReading(reading)) return []
  const away = units.anyHero ? heroesPickedAway(reading.units, shot.unitOverrides, index) : []
  const assigned = units.assignments.map((assignment) => assignment.unitId)
  return portraitOptions([...away, ...units.options], assigned, index)
}

const unitViews = computed((): UnitView[] => {
  const reading = shot.reading
  if (!reading || !isFormationReading(reading)) return []
  // A pick of a unit the side no longer fields is kept, and is no edit until it does.
  const counts = (pick: number | null | undefined): boolean =>
    pick === null || (pick !== undefined && units.options.includes(pick))
  return units.assignments.map((assignment, index) => ({
    index,
    unitId: assignment.unitId,
    state: assignment.state,
    edited: counts(shot.unitOverrides[index]),
    tile: reading.units[index]?.hexId ?? 0,
    card: shot.unitCards[index] ?? '',
    items: [
      ...unitChoices(index).map((id) => ({
        key: String(id),
        label: unitName(id),
        selected: id === assignment.unitId,
      })),
      { key: 'none', label: i18n.t('app.import-none'), selected: assignment.unitId === null },
    ],
  }))
})

const pickUnit = (index: number, key: string): void => {
  emit('setUnit', shot.id, index, key === 'none' ? null : Number(key))
}

// The picker of every hero, for one portrait, under the control that opened it.
const heroPicker = ref<{ index: number; toggle: Element } | null>(null)

const heroCandidates = computed(() => {
  const reading = shot.reading
  if (!heroPicker.value || !reading || !isFormationReading(reading)) return []
  return reading.units[heroPicker.value.index]?.candidates ?? []
})

const browseHeroes = (index: number): void => {
  const toggle = sectionEl.value?.querySelectorAll('.unit-pick')[index]
  if (toggle) heroPicker.value = { index, toggle }
}

const setHero = (unitId: number | null): void => {
  const target = heroPicker.value
  heroPicker.value = null
  if (target) emit('setUnit', shot.id, target.index, unitId)
}

// The unit pointed at in the list, ringed on both boards.
const hovered = ref<number | null>(null)

// The screenshot's board with its portraits, in the read image's pixels: the
// screenshot fills that box, so the board fit places tile numbers and rings on it.
const shotBoard = computed(() => {
  const reading = shot.reading
  if (!reading || !isFormationReading(reading) || !reading.board) return null
  const fit = reading.board
  const xs: number[] = []
  const ys: number[] = []
  for (const hex of BOARD_HEXES) {
    for (const corner of hexCorners(fit, hex)) {
      xs.push(corner.x)
      ys.push(corner.y)
    }
  }
  for (const { ring } of reading.units) ys.push(ring.y - ring.radius)
  const pad = fit.scale * 0.3
  const x = Math.min(...xs) - pad
  const y = Math.min(...ys) - pad
  const widths = new Map(
    BOARD_HEXES.map((hex) => [hex.getId(), tileOutline(hexCorners(fit, hex)).width]),
  )
  return {
    viewBox: `${x} ${y} ${Math.max(...xs) + pad - x} ${Math.max(...ys) + pad - y}`,
    size: reading.size,
    numbers: BOARD_HEXES.map((hex) => ({
      hexId: hex.getId(),
      ...hexCentre(fit, hex),
      width: widths.get(hex.getId())!,
    })),
    rings: reading.units.map(({ ring, hexId }, index) => ({
      index,
      ...ring,
      width: widths.get(hexId)!,
      state: units.assignments[index]?.state ?? 'none',
    })),
  }
})

// A missing unit pointed at in its list, ringed on both boards too.
const pointedMissing = ref<number | null>(null)

const pointedUnit = computed(() => {
  const placed = units.placed
  const unitId =
    hovered.value === null
      ? pointedMissing.value
      : (units.assignments[hovered.value]?.unitId ?? null)
  return placed && unitId !== null ? { team: placed.team, unitId } : null
})

// ---------- units the screenshot misses ----------

// The board side the shot fills, its deployment tiles on its board's map, and
// the tiles a portrait stands on.
const shotTiles = computed(() => {
  const placed = units.placed
  const reading = shot.reading
  if (!placed || !reading || !isFormationReading(reading)) return null
  return {
    team: placed.team,
    deploy: deploymentTiles(placed.mapKey, placed.team),
    shown: new Set(reading.units.map((u) => u.hexId)),
  }
})

const missing = computed(() => missingPlacing(shot, units))

const {
  nextUnits,
  choose,
  clickTile,
  hovered: hoveredTile,
  preview,
  picker: tilePicker,
  pickerItems,
  pickedHere,
  pick: pickTile,
  rows,
  typeError,
  typeTile,
  typeTileAndNext,
} = useTilePlacing({
  sides: () => (missing.value && shotTiles.value ? { [shotTiles.value.team]: missing.value } : {}),
  refusal: (side, hexId, text) => {
    if (!shotTiles.value?.deploy.has(hexId)) {
      return i18n.t('app.import-tile-refused', { tile: text, side: i18n.t(teamLabelKey(side)) })
    }
    return shotTiles.value.shown.has(hexId) ? i18n.t('app.import-tile-taken', { tile: text }) : null
  },
  setPick: (side, hexId, unitId) => emit('setPick', shot.id, side, hexId, unitId),
})

const shotTeam = computed(() => shotTiles.value?.team ?? null)
const sideClass = computed(() => (shotTeam.value === Team.ALLY ? 'ally' : 'enemy'))
const missingRows = computed(() => (shotTeam.value === null ? [] : rows(shotTeam.value)))

// The side's units on a tile, of every unit it fields: the portraits' and the missing ones.
const placeCount = computed(() => {
  const shown = unitViews.value.filter(
    (view) => view.unitId !== null && units.placed?.holds(view.tile),
  ).length
  return {
    placed: shown + missingRows.value.filter((row) => row.tile !== null).length,
    total: shown + missingRows.value.length,
  }
})

const pickTiles = computed(() => {
  const placing = missing.value
  const tiles = shotTiles.value
  const reading = shot.reading
  if (!placing || !tiles || !reading || !isFormationReading(reading) || !reading.board) return []
  const fit = reading.board
  return BOARD_HEXES.filter(
    (hex) => tiles.deploy.has(hex.getId()) && !tiles.shown.has(hex.getId()),
  ).map((hex) => ({
    hexId: hex.getId(),
    side: tiles.team,
    ...tileOutline(hexCorners(fit, hex)),
    ...hexCentre(fit, hex),
    unitId: placing.picks.get(hex.getId()) ?? null,
  }))
})

// A picked unit's portrait, drawn where and as large as the screenshot draws
// its own: the portraits' mean size and offset from their tile's centre, or
// where the reader looks for a portrait when it found none.
const mark = computed(() => {
  const reading = shot.reading
  if (!reading || !isFormationReading(reading) || !reading.board) return { radius: 0, dx: 0, dy: 0 }
  const fit = reading.board
  const offsets = reading.units.flatMap(({ hexId, ring }) => {
    const hex = BOARD_HEXES.find((h) => h.getId() === hexId)
    if (!hex) return []
    const centre = hexCentre(fit, hex)
    return [{ radius: ring.radius, dx: ring.x - centre.x, dy: ring.y - centre.y }]
  })
  if (offsets.length === 0)
    return { radius: RING_RADIUS * fit.scale, dx: 0, dy: -RING_RISE * fit.scale }
  const mean = (key: 'radius' | 'dx' | 'dy'): number =>
    offsets.reduce((sum, o) => sum + o[key], 0) / offsets.length
  return { radius: mean('radius'), dx: mean('dx'), dy: mean('dy') }
})

const previewMark = computed(() => {
  const shown = preview.value
  const tile = shown ? pickTiles.value.find((t) => t.hexId === shown.hexId) : undefined
  return shown && tile ? { ...tile, unitId: shown.unitId } : null
})

const boardFrame = ref<HTMLElement>()

// Where a popup opens: under the middle of what was clicked, measured on
// screen, since the board may be drawn smaller than its box.
const anchorAt = (
  event: Event,
  y: 'middle' | 'bottom',
): Pick<TilePicker, 'left' | 'top' | 'opener'> | null => {
  const frame = boardFrame.value?.getBoundingClientRect()
  if (!frame) return null
  const opener = event.currentTarget as Element
  const target = opener.getBoundingClientRect()
  return {
    opener,
    left: (target.left + target.width / 2 - frame.left) / frame.width,
    top:
      ((y === 'middle' ? target.top + target.height / 2 : target.bottom) - frame.top) /
      frame.height,
  }
}

const clickShotTile = (hexId: number, event: Event): void => {
  const team = shotTeam.value
  const at = anchorAt(event, 'middle')
  if (!at || team === null) return
  clickTile({ hexId, side: team, ...at })
}

// A portrait clicked on the screenshot, whose choices open under it.
const portraitPicker = ref<(Omit<TilePicker, 'side'> & { index: number }) | null>(null)

const clickPortrait = (index: number, event: Event): void => {
  const view = unitViews.value[index]
  const at = anchorAt(event, 'bottom')
  heroPicker.value = null
  if (!view || !at) return
  portraitPicker.value =
    portraitPicker.value?.index === index ? null : { index, hexId: view.tile, ...at }
}

// The open portrait's unit, the units it may be taken for (heroes first,
// then the rest, each with the tile it stands on), and its reading to confirm.
const portraitChoices = computed(() => {
  const target = portraitPicker.value
  const view = target ? unitViews.value[target.index] : undefined
  if (!target || !view) return null
  const tileOf = (unitId: number): number | null =>
    unitViews.value.find((v) => v.unitId === unitId)?.tile ??
    missingRows.value.find((row) => row.unitId === unitId)?.tile ??
    null
  const options = unitChoices(target.index)
  const item = (unitId: number): PickerItem => ({ unitId, tile: tileOf(unitId) })
  return {
    view,
    items: {
      heroes: options.filter(isBaseHeroId).map(item),
      extras: options.filter((unitId) => !isBaseHeroId(unitId)).map(item),
    },
    confirm: view.state === 'review' && view.unitId !== null ? view.unitId : undefined,
  }
})

const browsePortrait = (): void => {
  const target = portraitPicker.value
  portraitPicker.value = null
  if (target) heroPicker.value = { index: target.index, toggle: target.opener }
}

const setPortraitUnit = (unitId: number | null): void => {
  const target = portraitPicker.value
  portraitPicker.value = null
  if (target) emit('setUnit', shot.id, target.index, unitId)
}

const sectionEl = ref<HTMLElement>()
const tileBoxes = (): HTMLInputElement[] => [
  ...(sectionEl.value?.querySelectorAll<HTMLInputElement>('.tile-box') ?? []),
]
</script>

<template>
  <div v-if="unitViews.length || missingRows.length" ref="sectionEl" class="side">
    <ImportSideHead :label="i18n.t('app.units')">
      <TeamImportPlaceCount v-if="missingRows.length" v-bind="placeCount" />
    </ImportSideHead>
    <div class="boards">
      <figure v-if="shotBoard" class="board">
        <div ref="boardFrame" class="board-frame">
          <svg class="board-view" :viewBox="shotBoard.viewBox">
            <image
              :id="`${svgId}-shot`"
              :href="shot.thumb"
              x="0"
              y="0"
              :width="shotBoard.size.width"
              :height="shotBoard.size.height"
            />
            <TeamImportTile
              v-for="tile in pickTiles"
              :key="`pick-${tile.hexId}`"
              :points="tile.points"
              :tile-width="tile.width"
              :side="tile.side"
              :active="tilePicker?.hexId === tile.hexId"
              role="button"
              tabindex="0"
              :aria-label="i18n.t('app.import-tile', { tile: tile.hexId })"
              @click="clickShotTile(tile.hexId, $event)"
              @keydown="clickOnKey"
              @mouseenter="hoveredTile = { side: tile.side, hexId: tile.hexId }"
              @mouseleave="hoveredTile = null"
            />
            <!-- A portrait reaches into the tile behind its own, so the screenshot is
                 drawn again over the tint, cut to the portraits. -->
            <clipPath :id="`${svgId}-portraits`">
              <circle
                v-for="ring in shotBoard.rings"
                :key="ring.index"
                :cx="ring.x"
                :cy="ring.y"
                :r="ring.radius"
              />
            </clipPath>
            <use :href="`#${svgId}-shot`" :clip-path="`url(#${svgId}-portraits)`" />
            <circle
              v-for="ring in shotBoard.rings"
              :key="`ring-${ring.index}`"
              class="shot-ring"
              :class="[
                ring.state,
                { pointed: hovered === ring.index, open: portraitPicker?.index === ring.index },
              ]"
              :cx="ring.x"
              :cy="ring.y"
              :r="ring.radius"
              :stroke-width="ringWidth(ring.width, hovered === ring.index || ring.state !== 'sure')"
              role="button"
              tabindex="0"
              :aria-label="unitName(units.assignments[ring.index]?.unitId ?? null)"
              @click="clickPortrait(ring.index, $event)"
              @keydown="clickOnKey"
              @mouseenter="hovered = ring.index"
              @mouseleave="hovered = null"
              @focus="hovered = ring.index"
              @blur="hovered = null"
            />
            <template v-for="tile in pickTiles" :key="`mark-${tile.hexId}`">
              <TeamImportTileMark
                v-if="tile.unitId !== null"
                :x="tile.x + mark.dx"
                :y="tile.y + mark.dy"
                :radius="mark.radius"
                :tile-width="tile.width"
                :href="unitImage(tile.unitId)"
                :pointed="pointedMissing === tile.unitId"
              />
            </template>
            <TeamImportTileMark
              v-if="previewMark"
              preview
              :x="previewMark.x + mark.dx"
              :y="previewMark.y + mark.dy"
              :radius="mark.radius"
              :tile-width="previewMark.width"
              :href="unitImage(previewMark.unitId)"
            />
            <TeamImportTileNumber
              v-for="n in shotBoard.numbers"
              :key="`n-${n.hexId}`"
              :x="n.x"
              :y="n.y"
              :tile-width="n.width"
              :hex-id="n.hexId"
            />
          </svg>
          <TeamImportTilePicker
            v-if="tilePicker"
            :key="tilePicker.hexId"
            :picker="tilePicker"
            :items="pickerItems"
            :picked-here
            @pick="pickTile"
            @close="tilePicker = null"
          />
          <TeamImportTilePicker
            v-if="portraitPicker && portraitChoices"
            :key="portraitPicker.index"
            :picker="portraitPicker"
            :items="portraitChoices.items"
            :picked-here="portraitChoices.view.unitId"
            :confirm="portraitChoices.confirm"
            clear-label="app.import-none"
            :any-hero="units.anyHero"
            @pick="setPortraitUnit"
            @browse="browsePortrait"
            @confirm="setPortraitUnit(portraitChoices.view.unitId)"
            @close="portraitPicker = null"
          />
        </div>
        <figcaption>{{ i18n.t('app.import-in-screenshot') }}</figcaption>
      </figure>
      <TeamImportPlaced
        v-if="units.placed"
        :map-key="units.placed.mapKey"
        :sides="{ [units.placed.team]: units.placed.side }"
        :pointed="pointedUnit"
      />
    </div>
    <p v-if="missingRows.length" class="units-note">{{ i18n.t('app.import-place-missing') }}</p>
    <ImportCellGrid :class="sideClass">
      <ImportCell
        v-for="view in unitViews"
        :key="view.index"
        class="unit"
        :class="view.state"
        :card="view.card"
        :portrait="view.unitId === null ? null : unitImage(view.unitId)"
        @mouseenter="hovered = view.index"
        @mouseleave="hovered = null"
        @focusin="hovered = view.index"
        @focusout="hovered = null"
      >
        <template #name>
          <DropdownSelect
            :label="unitName(view.unitId)"
            :items="view.items"
            variant="dark"
            floating
            click-only
            class="unit-pick"
            :action="units.anyHero ? i18n.t('app.pick-hero') : undefined"
            @open="heroPicker = null"
            @select="pickUnit(view.index, $event)"
            @action="browseHeroes(view.index)"
          />
        </template>
        <template #meta>
          <span class="unit-tile">{{ i18n.t('app.import-tile', { tile: view.tile }) }}</span>
          <ImportCellState
            v-if="view.state === 'review' && view.unitId !== null"
            state="review"
            :reading="unitName(view.unitId)"
            @confirm="emit('setUnit', shot.id, view.index, view.unitId)"
          />
          <ImportCellState v-else-if="view.state === 'none'" state="none" />
          <ImportCellState v-else-if="view.edited" state="edited" />
        </template>
      </ImportCell>
      <template v-if="shotTeam !== null">
        <ImportCell
          v-for="row in missingRows"
          :key="row.unitId"
          class="unit missing"
          :class="{ next: nextUnits[shotTeam] === row.unitId, unplaced: row.tile === null }"
          card=""
          :portrait="unitImage(row.unitId)"
          @mouseenter="pointedMissing = row.unitId"
          @mouseleave="pointedMissing = null"
        >
          <template #name>
            <button
              type="button"
              class="cell-name"
              :aria-pressed="nextUnits[shotTeam] === row.unitId"
              @click="choose(shotTeam, row.unitId)"
            >
              {{ unitName(row.unitId) }}
            </button>
          </template>
          <template #meta>
            <TeamImportTileBox
              :tile="row.tile"
              :label="i18n.t('app.import-tile-for', { name: unitName(row.unitId) })"
              @focus="pointedMissing = row.unitId"
              @blur="pointedMissing = null"
              @change="typeTile(shotTeam, row.unitId, $event.target as HTMLInputElement)"
              @keydown.enter.prevent="typeTileAndNext(shotTeam, row.unitId, $event, tileBoxes())"
            />
            <TeamImportNextBadge v-if="nextUnits[shotTeam] === row.unitId" :side="shotTeam" />
          </template>
        </ImportCell>
      </template>
    </ImportCellGrid>
    <p v-if="typeError" class="type-error" role="alert">{{ typeError }}</p>
    <ImportHeroPicker
      v-if="heroPicker"
      :key="heroPicker.index"
      :toggle="heroPicker.toggle"
      :candidates="heroCandidates"
      :removable="false"
      @pick="setHero"
      @close="heroPicker = null"
    />
  </div>
</template>

<style scoped>
.unit-pick {
  --dropdown-trigger-width: 100%;
}

.boards {
  --placed-max-height: 380px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-sm);
}

.board {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  min-width: 0;
}

.board figcaption {
  font-size: 0.72rem;
  color: var(--import-text-dim);
}

.board-view {
  display: block;
  width: 100%;
  height: auto;
  max-height: var(--placed-max-height);
  border-radius: var(--radius-medium);
  background: rgba(0, 0, 0, 0.35);
}

.shot-ring {
  fill: none;
  stroke: var(--color-accent);
  pointer-events: all;
  cursor: pointer;
  outline: none;
}

.shot-ring.review {
  stroke: var(--import-warn);
}

.shot-ring.none {
  stroke: var(--import-bad);
}

.shot-ring.open {
  stroke: #fff;
}

.board-frame {
  position: relative;
}

.cells.ally {
  --pick-colour: var(--color-ally);
}

.cells.enemy {
  --pick-colour: var(--color-enemy);
}

.units-note {
  margin: var(--spacing-sm) 0;
  font-size: 0.78rem;
  color: var(--import-text-dim);
}

.type-error {
  margin: var(--spacing-sm) 0 0;
  font-size: 0.75rem;
  color: var(--import-bad);
}

.unit-tile {
  font-size: 0.72rem;
  color: var(--import-text-dim);
}
</style>
