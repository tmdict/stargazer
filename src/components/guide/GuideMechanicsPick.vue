<script setup lang="ts">
/* One pick on the Mechanics guide: what the mechanic means, and its modifiers
   as chips, or for the energy filter its value. A synergy narrowed to what the
   hero gains from leads on to the heroes who bring it. */

import { computed } from 'vue'

import CharacterFilterEnergy from '@/components/CharacterFilterEnergy.vue'
import FilterChip from '@/components/ui/FilterChip.vue'
import IconClose from '@/components/ui/IconClose.vue'
import { isEnergyPick, pickKey, type MechanicPick } from '@/lib/mechanics'
import { MECHANIC_TAGS } from '@/lib/mechanicTags'
import { matchesPick, type TagVocabulary } from '@/lib/tags'
import type { CharacterType } from '@/lib/types/character'
import type { AppLocale } from '@/lib/types/i18n'
import { interpolate } from '@/utils/interpolate'
import { mechanicMeaning } from '@/utils/mechanicMeaning'
import { appLabel, mechanicLabel, mechanicPickLabel, modifierLabel } from '@/utils/skillLabels'

const props = defineProps<{
  pick: MechanicPick
  // The heroes every other pick leaves.
  heroes: readonly CharacterType[]
  // The heroes of the page's own filters, whatever is picked.
  pool: readonly CharacterType[]
  vocabulary: TagVocabulary
  lang: AppLocale
}>()

const emit = defineEmits<{
  toggleModifier: [mod: string]
  setEnergy: [value: number]
  remove: []
  open: [pick: MechanicPick]
}>()

const label = computed(() => mechanicLabel(pickKey(props.pick), props.lang))

// Each chip's count is what the pick would keep with that chip switched on, so
// a zero is a dead end; an active chip shows the current count.
const chips = computed(() => {
  const { pick, heroes, vocabulary, lang } = props
  if (isEnergyPick(pick)) return []
  const info = vocabulary.get(pick.tag)
  if (!info || info.solo) return []
  return info.mods.map((mod) => {
    const active = pick.mods.includes(mod)
    const toggled = { tag: pick.tag, mods: active ? pick.mods : [...pick.mods, mod] }
    return {
      mod,
      label: modifierLabel(mod, pick.tag, lang),
      active,
      count: heroes.filter((hero) => matchesPick(hero.tags, toggled)).length,
    }
  })
})

// What only helps its own hero brings nobody else anything, so a mechanic that
// can go to an ally counts as Ally.
const givers = computed(() => {
  const { pick, pool } = props
  if (isEnergyPick(pick) || !MECHANIC_TAGS.get(pick.tag)?.gainsFromTags) return []
  return pick.mods.map((tag) => {
    const mods = MECHANIC_TAGS.get(tag)?.mods?.includes('ally') ? ['ally'] : []
    const brings = { tag, mods }
    return {
      pick: brings,
      count: pool.filter((hero) => matchesPick(hero.tags, brings)).length,
    }
  })
})
</script>

<template>
  <section class="pick">
    <h3>{{ label }}</h3>
    <CharacterFilterEnergy
      v-if="isEnergyPick(pick)"
      dark
      active
      :model-value="pick.energyAbove"
      :lang
      @update:model-value="emit('setEnergy', $event)"
    />
    <FilterChip
      v-for="chip in chips"
      :key="chip.mod"
      dark
      :label="chip.label"
      :count="chip.count"
      :active="chip.active"
      :disabled="!chip.active && chip.count === 0"
      @click="emit('toggleModifier', chip.mod)"
    />
    <button
      type="button"
      class="remove"
      :aria-label="`${appLabel('clear', lang)}: ${label}`"
      @click="emit('remove')"
    >
      <IconClose :size="11" />
    </button>
    <p v-if="!isEnergyPick(pick)" class="meaning">{{ mechanicMeaning(pick.tag, lang) }}</p>
    <button
      v-for="giver in givers"
      :key="giver.pick.tag"
      type="button"
      class="givers"
      @click="emit('open', giver.pick)"
    >
      {{
        interpolate(appLabel('mechanics-givers', lang), {
          mechanic: mechanicPickLabel(giver.pick, lang),
          n: giver.count,
        })
      }}
    </button>
  </section>
</template>

<style scoped>
.pick {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px 8px;
  padding: 9px 44px 9px 12px;
  border: 1px solid color-mix(in srgb, var(--color-accent) 38%, transparent);
  border-radius: var(--radius-medium);
  background: color-mix(in srgb, var(--color-accent) 8%, transparent);
}

.pick h3 {
  margin: 0 4px 0 0;
}

.meaning {
  flex-basis: 100%;
  margin: 0;
  font-size: var(--reading-secondary-size);
  color: var(--reading-muted);
}

.givers {
  padding: 2px 0;
  border: none;
  background: none;
  color: var(--color-accent);
  font: inherit;
  font-size: var(--reading-secondary-size);
  text-align: start;
  cursor: pointer;
}

.givers:hover {
  text-decoration: underline;
}

.remove {
  position: absolute;
  top: 8px;
  right: 8px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  color: var(--reading-text);
  cursor: pointer;
}

.remove:hover {
  background: rgba(255, 255, 255, 0.26);
}

@media (max-width: 768px) {
  .pick {
    --chip-dark-padding-block: 6px;
    --chip-dark-font-size: 0.82rem;
    padding-right: 52px;
  }

  .givers {
    min-height: 40px;
  }

  .remove {
    width: 36px;
    height: 36px;
  }
}
</style>
