<script setup lang="ts">
/* The heroes of the Mechanics guide: with nothing picked all of them, else by
   which of the picks they have. The skills that carry the picks show under the
   mouse, and on the hero's own card, the default slot. */

import { computed } from 'vue'

import GuideMechanicsHeroes from '@/components/guide/GuideMechanicsHeroes.vue'
import {
  isEnergyPick,
  matchesMechanic,
  pickKey,
  totalEnergy,
  type MechanicPick,
} from '@/lib/mechanics'
import { pickPins } from '@/lib/tags'
import type { CharacterType } from '@/lib/types/character'
import type { AppLocale } from '@/lib/types/i18n'
import type { TagPick } from '@/lib/types/skill'
import { appLabel, mechanicLabel, mechanicPickLabel, pinLabel } from '@/utils/skillLabels'

const props = defineProps<{
  picks: readonly MechanicPick[]
  // Each has at least one of the picks, if there are any.
  heroes: readonly CharacterType[]
  // The heroes a mechanic pointed at lights; null lights none.
  lit: ReadonlySet<CharacterType> | null
  // The hero whose card is open.
  open: CharacterType | null
  // The tags a hero's skills open on.
  chipsFor: (hero: CharacterType) => TagPick[]
  lang: AppLocale
}>()

const emit = defineEmits<{
  show: [hero: CharacterType]
  point: [hero: CharacterType | null]
  clear: []
}>()

const label = (key: string): string => appLabel(key, props.lang)

// The more of the picks, then the more heroes, the higher a group stands. The
// one with every pick is there even with no hero in it.
const groups = computed(() => {
  const keyOf = (picks: readonly MechanicPick[]): string => picks.map(pickKey).join()
  const byPicks = new Map<string, { picks: readonly MechanicPick[]; heroes: CharacterType[] }>([
    [keyOf(props.picks), { picks: props.picks, heroes: [] }],
  ])
  for (const hero of props.heroes) {
    const picks = props.picks.filter((pick) => matchesMechanic(hero, pick))
    const key = keyOf(picks)
    const group = byPicks.get(key) ?? { picks, heroes: [] }
    byPicks.set(key, group)
    group.heroes.push(hero)
  }
  return [...byPicks]
    .map(([key, group]) => ({ key, ...group }))
    .sort((a, b) => b.picks.length - a.picks.length || b.heroes.length - a.heroes.length)
})

const source = (hero: CharacterType, pick: MechanicPick): string =>
  isEnergyPick(pick)
    ? String(totalEnergy(hero))
    : pickPins(hero.tags, pick)
        .map((pin) => pinLabel(pin, props.lang))
        .join(', ')

const notesFor = (hero: CharacterType): { label: string; value: string }[] =>
  props.picks
    .filter((pick) => matchesMechanic(hero, pick))
    .map((pick) => ({ label: mechanicLabel(pickKey(pick), props.lang), value: source(hero, pick) }))
</script>

<template>
  <div>
    <div class="head">
      <h2 aria-live="polite" aria-atomic="true">
        {{ label('heroes') }}
        <span :class="picks.length > 0 ? 'visually-hidden' : 'count'">{{
          groups[0]?.heroes.length
        }}</span>
      </h2>
      <button v-if="picks.length > 0" type="button" class="link-button" @click="emit('clear')">
        {{ label('clear') }}
      </button>
    </div>
    <section v-for="group in groups" :key="group.key" class="group">
      <h3 v-if="picks.length > 0">
        <span
          v-for="pick in picks"
          :key="pickKey(pick)"
          class="pick"
          :class="{ missing: !group.picks.includes(pick) }"
          :aria-hidden="!group.picks.includes(pick)"
          >{{ mechanicPickLabel(pick, lang) }}</span
        >
        <span class="count">{{ group.heroes.length }}</span>
      </h3>
      <GuideMechanicsHeroes
        :heroes="group.heroes"
        :lit
        :chips-for
        :notes-for="picks.length > 0 ? notesFor : undefined"
        :open
        :lang
        @show="emit('show', $event)"
        @point="emit('point', $event)"
      >
        <slot />
      </GuideMechanicsHeroes>
    </section>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  align-items: baseline;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.head h2 {
  margin: 0;
  padding: 0;
  border: none;
}

.head .link-button {
  margin-left: auto;
}

.group + .group {
  margin-top: var(--spacing-xl);
}

.group h3 {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 14px;
  margin: 0 0 var(--spacing-md);
  padding-bottom: 6px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  font-size: var(--reading-secondary-size);
}

/* A filled dot for a pick the group has, a hollow one for a pick it lacks. */
.pick {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.pick::before {
  flex: none;
  width: 8px;
  height: 8px;
  border: 1.5px solid var(--color-accent);
  border-radius: 50%;
  background: var(--color-accent);
  content: '';
}

.pick.missing {
  color: rgba(255, 255, 255, 0.38);
  font-weight: 500;
}

.pick.missing::before {
  border-color: rgba(255, 255, 255, 0.32);
  background: none;
}

.head .count {
  margin-left: 4px;
}

.group .count {
  margin-left: auto;
}

.count {
  font-size: 0.85em;
  font-weight: 400;
  color: var(--reading-muted);
}

@media (max-width: 768px) {
  .head .link-button {
    min-height: 36px;
  }
}
</style>
