<script setup lang="ts">
/* Per-board edit dock for hero upgrade attrs: per-team clear and bulk actions
   flank a centered layer selector. Every board mounts its own dock (actions
   stay adjacent to the heroes they change), while the ALL / P / R choice is
   one page-global value (useAttrLayerSelection) shared by all docks. */

import { computed } from 'vue'

import IconTrashSmall from '@/components/ui/IconTrashSmall.vue'
import UpgradeBulkActions from '@/components/ui/UpgradeBulkActions.vue'
import UpgradeDock from '@/components/ui/UpgradeDock.vue'
import UpgradeDockChip from '@/components/ui/UpgradeDockChip.vue'
import UpgradeDockDivider from '@/components/ui/UpgradeDockDivider.vue'
import UpgradeDockLabel from '@/components/ui/UpgradeDockLabel.vue'
import UpgradeLayerChips from '@/components/ui/UpgradeLayerChips.vue'
import { useArmedConfirm } from '@/composables/useArmedConfirm'
import { useAttrLayerSelection } from '@/composables/useAttrLayerSelection'
import { useSelectionState } from '@/composables/useSelectionState'
import {
  kindOfAttr,
  UPGRADE_ATTRS,
  upgradeLevels,
  withUpgradeLevels,
} from '@/lib/characters/attributes'
import { getTilesWithCharactersByTeam, isHeroUnit } from '@/lib/characters/character'
import { applyAction, changedKinds, type LevelAction } from '@/lib/characters/upgradeLevels'
import { Team } from '@/lib/types/team'
import type { GridContext } from '@/stores/gridContext'
import { artifactSlot } from '@/stores/grids'
import { useI18nStore } from '@/stores/i18n'

const props = defineProps<{
  context: GridContext
  showUpgrades: boolean
}>()

const i18n = useI18nStore()
const { select, effectiveLayers, litChoice } = useAttrLayerSelection()

// Bulk actions and the lit chip both follow the effective set, so what the
// dock shows selected is exactly what it will edit.
const visibleAttrIds = computed(() => (props.showUpgrades ? UPGRADE_ATTRS : []))
const editLayers = computed(() => effectiveLayers(visibleAttrIds.value))

// The bulk upgrade actions edit real heroes only, but the clear wipes the
// whole side: a side holding just placeholders, phantimals, or an artifact
// must still be clearable.
const sideState = (team: Team): { heroIds: number[]; hasContent: boolean } => {
  const tiles = getTilesWithCharactersByTeam(props.context.grid, team)
  return {
    heroIds: tiles
      .filter((tile) => tile.characterId !== undefined && isHeroUnit(tile.characterId))
      .map((tile) => tile.characterId!),
    hasContent:
      tiles.length > 0 ||
      artifactSlot(props.context.artifacts, team) !== null ||
      artifactSlot(props.context.duelArtifacts, team) !== null,
  }
}

// The enemy half hides under team view: destructive and bulk controls must not
// target units the crop has hidden.
const sides = computed(() => {
  const all = [
    { team: Team.ALLY, klass: 'ally', label: i18n.t('app.ally'), ...sideState(Team.ALLY) },
    { team: Team.ENEMY, klass: 'enemy', label: i18n.t('app.enemy'), ...sideState(Team.ENEMY) },
  ]
  return props.context.teamView ? all.filter((side) => side.team === Team.ALLY) : all
})

const editKinds = computed(() => editLayers.value.flatMap((id) => kindOfAttr(id) ?? []))

// The heroes of a side Reset, Raise or Max would change, with their new
// records, the skill mode kept.
const actionChanges = (action: LevelAction, team: Team, heroIds: number[]) =>
  heroIds.flatMap((id) => {
    const record = props.context.getAttrs(team, id)
    const before = upgradeLevels(record)
    const next = applyAction(before, action, editKinds.value)
    return changedKinds(before, next).length
      ? [{ id, record: withUpgradeLevels(record, next) }]
      : []
  })

const can = (action: LevelAction, team: Team, heroIds: number[]): boolean =>
  actionChanges(action, team, heroIds).length > 0

const run = (action: LevelAction, team: Team, heroIds: number[]): void => {
  for (const { id, record } of actionChanges(action, team, heroIds)) {
    props.context.setAttrs(team, id, record)
  }
}

// Per-team wipe, two-step armed like every destructive control. Bulk removal
// may delete the unit a pending tap/lift gesture references, so the gesture
// state drops with it.
const { armed, confirm } = useArmedConfirm()
const { clearTargetHex, clearLiftedHex } = useSelectionState()
const clearTeam = (team: Team): void => {
  if (!confirm(String(team))) return
  props.context.clearTeam(team)
  clearTargetHex()
  clearLiftedHex()
}
</script>

<template>
  <UpgradeDock class="tp-dock capture-exclude">
    <div v-for="side in sides" :key="side.klass" class="dock-cluster" :class="side.klass">
      <UpgradeDockChip
        danger
        :armed="armed === String(side.team)"
        :disabled="!side.hasContent"
        :tip="i18n.t('app.clear-team')"
        @click="clearTeam(side.team)"
      >
        <IconTrashSmall :size="12" />
      </UpgradeDockChip>
      <UpgradeDockDivider />
      <UpgradeDockLabel>{{ side.label }}</UpgradeDockLabel>
      <UpgradeBulkActions
        v-if="editLayers.length > 0"
        :can-reset="can('reset', side.team, side.heroIds)"
        :can-raise="can('raise', side.team, side.heroIds)"
        @reset="run('reset', side.team, side.heroIds)"
        @raise="run('raise', side.team, side.heroIds)"
        @max="run('max', side.team, side.heroIds)"
      />
    </div>

    <UpgradeLayerChips
      v-if="showUpgrades"
      class="dock-selector"
      :lit="litChoice(visibleAttrIds)"
      @select="select"
    />
  </UpgradeDock>
</template>

<style scoped>
.tp-dock {
  container-type: inline-size;
  position: relative;
  justify-content: space-between;
  width: 100%;
}

.dock-cluster {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.dock-cluster.enemy {
  flex-direction: row-reverse;
}

.dock-selector {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

@container (max-width: 479px) {
  .dock-label {
    display: none;
  }
}
@container (max-width: 359px) {
  .dock-cluster {
    gap: var(--spacing-xs);
  }
  .dock-divider {
    display: none;
  }
  .tp-dock .dock-selector {
    gap: 4px;
  }
  .dock-selector :deep(.layer-chip) {
    padding: 2px 9px;
  }
}
</style>
