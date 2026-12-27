<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import HoldRing from '@/components/ui/HoldRing.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import UpgradeLevelPicker from '@/components/ui/UpgradeLevelPicker.vue'
import UpgradePill from '@/components/ui/UpgradePill.vue'
import { useInfoTip } from '@/composables/useInfoTip'
import { heroInspectTarget, useInspect } from '@/composables/useInspect'
import { useLongPress } from '@/composables/useLongPress'
import { upgradeLevels, withUpgradeLevels } from '@/lib/characters/attributes'
import { getTilesWithCharactersByTeam, isHeroUnit, toBaseHeroId } from '@/lib/characters/character'
import { teamPowerNet } from '@/lib/characters/paragon'
import { levelsName, withPick, type UpgradeKind } from '@/lib/characters/upgradeLevels'
import type { InspectTarget } from '@/lib/types/inspect'
import { Team } from '@/lib/types/team'
import { useGameDataStore } from '@/stores/gameData'
import type { GridContext } from '@/stores/gridContext'
import { useI18nStore } from '@/stores/i18n'
import { localizedDisplayName } from '@/utils/nameFormatting'

const props = defineProps<{
  context: GridContext
  // Pill display, both layers together (one Grid Info toggle governs them).
  // On, a portrait tap opens the level picker; off, the panel is portraits
  // and names.
  showUpgrades: boolean
  readonly?: boolean
}>()

// `pill` stands in for the upgrade pill and `controls` follows the name, for a
// board whose heroes carry other values; `mark` sits on the portrait's rim.
// With either of the first two a hero is a group of its own controls instead
// of one button.
const slots = defineSlots<{
  mark?(props: { team: Team; hero: PanelHero }): unknown
  pill?(props: { team: Team; hero: PanelHero }): unknown
  controls?(props: { team: Team; hero: PanelHero }): unknown
}>()
const grouped = computed(() => !!slots.pill || !!slots.controls)

const gameData = useGameDataStore()
const i18n = useI18nStore()

interface PanelHero {
  characterId: number
  name: string
  image: string
  paragon: number
  refinement: number
  faction?: string
  inspectTarget: InspectTarget | null
}

// Phantimals and companions carry no values of their own.
const heroesFor = (team: Team): PanelHero[] =>
  getTilesWithCharactersByTeam(props.context.grid, team)
    .filter((tile) => tile.characterId !== undefined && isHeroUnit(tile.characterId))
    .map((tile) => {
      const characterId = tile.characterId!
      const character = gameData.getCharacterById(toBaseHeroId(characterId))
      const canonicalName = character?.name ?? ''
      return {
        characterId,
        name: localizedDisplayName(i18n.t, 'character', canonicalName),
        image: gameData.getCharacterImage(canonicalName),
        ...upgradeLevels(props.context.getAttrs(team, characterId)),
        faction: character?.faction,
        inspectTarget: character ? heroInspectTarget(character) : null,
      }
    })

const allyHeroes = computed(() => heroesFor(Team.ALLY))
const enemyHeroes = computed(() => heroesFor(Team.ENEMY))

// Net Rivalry-mode stat (Inspiration minus the enemy's Intimidation), driven by
// paragon alone. The enemy's is the negation of the ally's (the two mirror).
const allyRivalryStat = computed(() =>
  teamPowerNet(
    allyHeroes.value.map((hero) => ({ level: hero.paragon, faction: hero.faction })),
    enemyHeroes.value.map((hero) => ({ level: hero.paragon, faction: hero.faction })),
  ),
)

const canEdit = computed(() => !props.readonly && props.showUpgrades)
const asButton = computed(() => canEdit.value && !grouped.value)

const sides = computed(() => [
  { team: Team.ALLY, klass: 'ally', heroes: allyHeroes.value, rivalryStat: allyRivalryStat.value },
  {
    team: Team.ENEMY,
    klass: 'enemy',
    heroes: enemyHeroes.value,
    rivalryStat: -allyRivalryStat.value,
  },
])

// An empty side would render as a blank half; team view crops the grid to the
// ally side, so the panel follows.
const visibleSides = computed(() => {
  const populated = sides.value.filter((side) => side.heroes.length > 0)
  return props.context.teamView ? populated.filter((side) => side.team === Team.ALLY) : populated
})

// The hero the level picker is open for, and the hero's button.
const picking = ref<{ team: Team; characterId: number; toggle: HTMLElement } | null>(null)
const togglePicker = (event: MouseEvent, team: Team, hero: PanelHero): void => {
  const open = picking.value
  picking.value =
    open?.team === team && open.characterId === hero.characterId
      ? null
      : { team, characterId: hero.characterId, toggle: event.currentTarget as HTMLElement }
}
const pickedHero = computed(() => {
  const open = picking.value
  return open
    ? (sides.value
        .find((side) => side.team === open.team)
        ?.heroes.find((hero) => hero.characterId === open.characterId) ?? null)
    : null
})
// A hero taken off the board, or a panel that stops editing, takes the
// picker with it.
watch([pickedHero, canEdit], ([hero, editing]) => {
  if (!hero || !editing) picking.value = null
})

// Both levels in one write, so one pick is one step to undo.
const pick = (kind: UpgradeKind, level: number): void => {
  const open = picking.value
  const hero = pickedHero.value
  if (!open || !hero) return
  const next = withPick(hero, kind, level)
  const record = props.context.getAttrs(open.team, hero.characterId)
  props.context.setAttrs(open.team, hero.characterId, withUpgradeLevels(record, next))
}

// Right-click or hold opens the hero's skills, as on the board. Not gated on
// readonly: a shared board inspects too.
const { inspect } = useInspect()
const {
  pressing,
  start: startHold,
  onContextMenu,
} = useLongPress<PanelHero>((hero) => {
  if (hero.inspectTarget) void inspect(hero.inspectTarget)
})

const heroAria = (hero: PanelHero): string => {
  const parts = [hero.name]
  if (props.showUpgrades) parts.push(levelsName(hero, i18n.t))
  return parts.join(', ')
}

const rivalryStatClass = (stat: number): string => (stat > 0 ? 'pos' : stat < 0 ? 'neg' : 'zero')

// The label is hidden when the stat is 0 (the v-if), so only the two signs reach here.
const rivalryStatName = (stat: number): string =>
  stat > 0 ? i18n.t('app.inspiration') : i18n.t('app.intimidation')

// Inspiration (positive) and Intimidation (negative) have separate in-game
// descriptions; the panel hides the tooltip at 0, so even never reaches here.
const rivalryStatInfo = (stat: number): string =>
  stat < 0 ? i18n.t('app.intimidation-info') : i18n.t('app.inspiration-info')

const formatRivalryStat = (stat: number): string => {
  const magnitude = Number.isInteger(stat) ? String(Math.abs(stat)) : Math.abs(stat).toFixed(1)
  const sign = stat > 0 ? '+' : stat < 0 ? '-' : ''
  return `${sign}${magnitude}`
}

// Track the hovered side, not its value, so the tooltip text stays live if the stat
// flips sign while the label is hovered.
const {
  anchor: hoveredStatEl,
  payload: hoveredTeam,
  hoverOpen: onStatEnter,
  hoverClose: onStatLeave,
  toggle: onStatToggle,
} = useInfoTip<Team>()
const hoveredStat = computed(
  () => sides.value.find((side) => side.team === hoveredTeam.value)?.rivalryStat ?? 0,
)
</script>

<template>
  <div
    v-if="visibleSides.length > 0"
    class="team-power capture-exclude"
    :class="{ single: visibleSides.length === 1 }"
  >
    <div v-for="side in visibleSides" :key="side.klass" class="tp-block" :class="side.klass">
      <div v-if="showUpgrades" class="tp-head">
        <span class="stat" :class="rivalryStatClass(side.rivalryStat)">
          <span class="stat-num">{{ formatRivalryStat(side.rivalryStat) }}</span>
          <span
            v-if="side.rivalryStat !== 0"
            class="stat-label"
            @mouseenter="onStatEnter($event, side.team)"
            @mouseleave="onStatLeave"
            @click="onStatToggle($event, side.team)"
          >
            {{ rivalryStatName(side.rivalryStat) }}
          </span>
        </span>
      </div>
      <div class="heroes">
        <component
          :is="asButton ? 'button' : 'div'"
          v-for="hero in side.heroes"
          :key="hero.characterId"
          :type="asButton ? 'button' : undefined"
          :role="asButton ? undefined : 'group'"
          class="hero inspectable"
          :class="{ static: !canEdit }"
          :aria-label="heroAria(hero)"
          :title="canEdit ? i18n.t('app.upgrade-set') : undefined"
          :aria-haspopup="canEdit ? 'dialog' : undefined"
          @click="canEdit && togglePicker($event, side.team, hero)"
          @pointerdown="hero.inspectTarget && startHold($event, hero)"
          @contextmenu="hero.inspectTarget && onContextMenu($event, hero)"
        >
          <!-- The frame holds the hold ring outside the portrait's clipped circle.
               draggable=false: a native image drag would start inside the
               hold's move tolerance and abandon it. -->
          <span class="portrait-frame">
            <span class="portrait">
              <img
                v-if="hero.image"
                class="portrait-img"
                :src="hero.image"
                alt=""
                draggable="false"
              />
            </span>
            <slot name="mark" :team="side.team" :hero />
            <HoldRing v-if="pressing === hero" />
          </span>
          <slot name="pill" :team="side.team" :hero>
            <UpgradePill
              v-if="showUpgrades"
              class="pill"
              :paragon="hero.paragon"
              :refinement="hero.refinement"
              nested
            />
          </slot>
          <span class="hero-name" :title="hero.name">{{ hero.name }}</span>
          <slot name="controls" :team="side.team" :hero />
        </component>
      </div>
    </div>

    <TooltipPopup
      v-if="hoveredStatEl && hoveredStat !== 0"
      :target-element="hoveredStatEl"
      max-width="260px"
    >
      <template #content>{{ rivalryStatInfo(hoveredStat) }}</template>
    </TooltipPopup>
    <UpgradeLevelPicker
      v-if="picking && pickedHero"
      :key="`${picking.team}-${picking.characterId}`"
      :heroes="[pickedHero]"
      :toggle="picking.toggle"
      @pick="pick"
      @close="picking = null"
    />
  </div>
</template>

<style scoped>
.team-power {
  container-type: inline-size;
  display: flex;
  width: 100%;
  margin-top: var(--spacing-lg);
  padding-bottom: var(--spacing-md);
}

.tp-block {
  flex: 1;
  min-width: 0;
  padding: var(--spacing-md) var(--spacing-md);
}
.tp-block.ally {
  background: color-mix(in srgb, var(--color-ally) 5%, transparent);
}
.tp-block.enemy {
  background: color-mix(in srgb, var(--color-enemy) 5%, transparent);
  border-left: 1px solid var(--color-border-primary);
}
.team-power.single .heroes {
  justify-content: space-evenly;
}
.team-power.single .tp-block.enemy {
  border-left: none;
}

.tp-head {
  display: flex;
  min-height: 28px;
  margin-bottom: var(--spacing-md);
}
.tp-block.enemy .tp-head {
  justify-content: flex-end;
}
.tp-block.enemy .stat {
  flex-direction: row-reverse;
}

.stat {
  display: inline-flex;
  align-items: baseline;
  gap: var(--spacing-sm);
}
.stat-label {
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--color-text-secondary);
  border-bottom: 1px dotted var(--color-border-primary);
  cursor: help;
}
@container (max-width: 319px) {
  .stat-label {
    display: none;
  }
}
.stat-num {
  font-weight: 700;
  font-size: 1.05rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
  line-height: 1;
}
.stat.pos .stat-num {
  color: var(--color-success);
}
.stat.neg .stat-num {
  color: var(--color-danger-text);
}
.stat.zero .stat-num {
  color: var(--color-text-secondary);
}

.heroes {
  display: flex;
  flex-wrap: nowrap;
  --hero-gap: 4px;
  gap: var(--hero-gap);
}
.tp-block.enemy .heroes {
  justify-content: flex-end;
}

.hero {
  flex: 0 0 calc((100% - 4 * var(--hero-gap)) / 5);
  min-width: 0;
  max-width: var(--hero-icon-size);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  font: inherit;
}
.portrait-frame {
  position: relative;
  width: 100%;
}
.portrait {
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2px solid var(--hero-icon-ring);
  background-color: var(--color-bg-secondary);
  transition: transform 0.12s ease;
}
.portrait-img {
  display: block;
  width: 116%;
  height: 116%;
  object-fit: cover;
}
.hero:hover .portrait {
  transform: scale(1.06);
}
.hero.static {
  cursor: default;
}
.hero.static:hover .portrait {
  transform: none;
}
.pill {
  margin-top: -6px;
  position: relative;
  z-index: 1;
  --upill-font-size: 7.5px;
  --upill-min-width: 17px;
  --upill-pad-block: 2px;
  --upill-pad-inline: 3px;
}
.hero-name {
  display: none;
  max-width: 100%;
  font-size: 0.64rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@container (min-width: 480px) {
  .tp-block {
    padding: var(--spacing-md) var(--spacing-lg);
  }
  .stat-num {
    font-size: 1.3rem;
  }
  .hero-name {
    display: block;
  }
  .pill {
    margin-top: -7px;
    --upill-font-size: 9px;
    --upill-min-width: 21px;
    --upill-pad-block: 2.5px;
    --upill-pad-inline: 4px;
  }
}
</style>
