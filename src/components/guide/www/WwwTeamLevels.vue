<script setup lang="ts">
/* The Upgrades menu of one side, or of both under their names, which sets a
   level on all of a side's heroes at once, in every game shown. A level is lit
   while every one of them shares it. */

import { sideLabelKey } from './WwwTeamRow.vue'
import DropdownSelect from '@/components/ui/DropdownSelect.vue'
import UpgradeLevelChips from '@/components/ui/UpgradeLevelChips.vue'
import { ATTR_PARAGON, ATTR_REFINEMENT } from '@/lib/characters/attributes'
import type { WwwGame, WwwLevelAttr, WwwSlotHero } from '@/lib/pvp/www/match'
import type { TeamSide } from '@/lib/pvp/www/panel'
import { useI18nStore } from '@/stores/i18n'

const { sides, games } = defineProps<{
  sides: readonly TeamSide[]
  games: readonly WwwGame[]
}>()

const emit = defineEmits<{
  level: [side: TeamSide, attr: WwwLevelAttr, level: number]
}>()

const LEVEL_ATTRS = [
  { attr: 'paragon', id: ATTR_PARAGON },
  { attr: 'refinement', id: ATTR_REFINEMENT },
] as const

const i18n = useI18nStore()

const heroesOf = (side: TeamSide): WwwSlotHero[] =>
  games.flatMap((game) => game[side].heroes.flatMap((hero) => (hero ? [hero] : [])))

const sharedLevel = (side: TeamSide, attr: WwwLevelAttr): number | null => {
  const levels = new Set(heroesOf(side).map((hero) => hero[attr]))
  return levels.size === 1 ? [...levels][0]! : null
}
</script>

<template>
  <div
    class="www-team-levels"
    role="group"
    :aria-label="sides.map((side) => i18n.t(sideLabelKey(side))).join(', ')"
  >
    <DropdownSelect :label="i18n.t('app.upgrades')" floating>
      <div v-for="side in sides" :key="side" class="www-levels">
        <span v-if="sides.length > 1" class="www-levels-side" :class="side">
          {{ i18n.t(sideLabelKey(side)) }}
        </span>
        <template v-for="{ attr, id } in LEVEL_ATTRS" :key="attr">
          <span class="www-levels-label">{{ i18n.t(`app.${attr}`) }}</span>
          <UpgradeLevelChips
            :attr-id="id"
            :lit="sharedLevel(side, attr)"
            :disabled="!heroesOf(side).length"
            @pick="emit('level', side, attr, $event)"
          />
        </template>
      </div>
    </DropdownSelect>
  </div>
</template>

<style scoped>
.www-team-levels {
  --control-font-size: var(--chip-dark-font-size);
}

.www-levels {
  display: grid;
  grid-template-columns: auto auto;
  align-items: center;
  gap: 10px 12px;
  padding: var(--spacing-sm);
}

.www-levels + .www-levels {
  border-top: 1px solid var(--color-border-light);
}

.www-levels-side {
  grid-column: 1 / -1;
  font-size: 12px;
  font-weight: 700;
}

.www-levels-side.a {
  color: var(--unit-frame-ally);
}

.www-levels-side.b {
  color: var(--unit-frame-enemy);
}

.www-levels-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-text-secondary);
}
</style>
