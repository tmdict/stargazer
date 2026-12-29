<script setup lang="ts">
/* One pick on the Mechanics guide: what the mechanic means, and its modifiers
   as chips, or for the energy filter its value. A synergy narrowed to what the
   hero gains from leads on to the heroes who bring it. */

import { computed } from 'vue'

import CharacterFilterEnergy from '@/components/CharacterFilterEnergy.vue'
import FilterChip from '@/components/ui/FilterChip.vue'
import IconClose from '@/components/ui/IconClose.vue'
import { isEnergyPick, pickKey, type MechanicPick, type Tagged } from '@/lib/mechanics'
import { MECHANIC_TAGS } from '@/lib/mechanicTags'
import { matchesPick, type TagVocabulary } from '@/lib/tags'
import type { AppLocale } from '@/lib/types/i18n'
import { interpolate } from '@/utils/interpolate'
import { mechanicMeaning } from '@/utils/mechanicMeaning'
import { appLabel, mechanicLabel, mechanicPickLabel, modifierLabel } from '@/utils/skillLabels'

const props = defineProps<{
  pick: MechanicPick
  // The heroes and items every other pick leaves in the open tab.
  left: readonly Tagged[]
  // The heroes of the page's own filters, whatever is picked.
  heroes: readonly Tagged[]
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
  const { pick, left, vocabulary, lang } = props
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
      count: left.filter(({ tags }) => matchesPick(tags, toggled)).length,
    }
  })
})

// What only helps its own hero brings nobody else anything, so a mechanic that
// can go to an ally counts as Ally.
const givers = computed(() => {
  const { pick, heroes } = props
  if (isEnergyPick(pick) || !MECHANIC_TAGS.get(pick.tag)?.gainsFromTags) return []
  return pick.mods.map((tag) => {
    const mods = MECHANIC_TAGS.get(tag)?.mods?.includes('ally') ? ['ally'] : []
    const brings = { tag, mods }
    return {
      pick: brings,
      count: heroes.filter(({ tags }) => matchesPick(tags, brings)).length,
    }
  })
})
</script>

<template>
  <section class="pick">
    <div class="pill">
      <h3>{{ label }}</h3>
      <button
        type="button"
        class="remove"
        :aria-label="`${appLabel('clear', lang)}: ${label}`"
        @click="emit('remove')"
      >
        <IconClose :size="10" />
      </button>
    </div>
    <div class="body">
      <p v-if="!isEnergyPick(pick)">{{ mechanicMeaning(pick.tag, lang) }}</p>
      <div v-if="isEnergyPick(pick) || chips.length > 0 || givers.length > 0" class="controls">
        <CharacterFilterEnergy
          v-if="isEnergyPick(pick)"
          dark
          active
          :model-value="pick.energyAbove"
          :lang
          @update:model-value="emit('setEnergy', $event)"
        />
        <div v-if="chips.length > 0" class="chips">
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
        </div>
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
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The columns are the page's, so that the texts beside the pills start at one line,
   and so do the modifiers. Where the page has fewer, what has no column goes under
   what comes before it. */
.pick {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  align-items: baseline;
  row-gap: 7px;
}

/* As tall as the modifiers' chips. The corners are half the height of a one-line
   pill, so a long name wraps in a rounded box. */
.pill {
  display: flex;
  align-items: center;
  justify-self: start;
  gap: 2px;
  padding: 1px 3px 1px 10px;
  border-radius: 11px;
  background: var(--color-accent-active);
}

.pill h3 {
  margin: 0;
  color: #fff;
  font-size: var(--reading-small-size);
  line-height: 1.25;
}

.pill h3:lang(ja) {
  word-break: auto-phrase;
}

.remove {
  display: grid;
  flex: none;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: none;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
}

.remove:hover {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.body {
  display: grid;
  grid-column: 2 / -1;
  grid-template-columns: subgrid;
  align-items: baseline;
}

.body > :only-child {
  grid-column: 1 / -1;
}

.controls {
  display: grid;
  justify-items: start;
  gap: 7px;
}

.body p {
  margin: 0;
  font-size: var(--reading-secondary-size);
  line-height: 1.45;
  color: var(--reading-muted);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 7px;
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

@container (max-width: 960px) {
  .body {
    grid-template-columns: minmax(0, 1fr);
    gap: 7px;
  }
}

@media (max-width: 768px) {
  .body {
    grid-column: 1;
  }

  .pick {
    --chip-dark-padding-block: 6px;
    --chip-dark-font-size: 0.82rem;
  }

  .pill {
    padding: 0 0 0 12px;
    border-radius: 16px;
  }

  .remove {
    width: 36px;
    height: 32px;
  }

  .givers {
    min-height: 40px;
  }
}
</style>
