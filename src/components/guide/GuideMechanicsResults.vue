<script setup lang="ts">
/* The heroes a selection on the Mechanics guide leaves: first those who have
   every pick, each with the skills that carry it, then those who have only
   some, by which. */

import { computed } from 'vue'

import CharacterIcon from '@/components/CharacterIcon.vue'
import GuideMechanicsHeroes from '@/components/guide/GuideMechanicsHeroes.vue'
import {
  isEnergyPick,
  matchesMechanic,
  pickKey,
  tagPicksOf,
  totalEnergy,
  type MechanicPick,
} from '@/lib/mechanics'
import { pickPins, usablePicks } from '@/lib/tags'
import type { CharacterType } from '@/lib/types/character'
import type { AppLocale } from '@/lib/types/i18n'
import type { TagPick } from '@/lib/types/skill'
import { interpolate } from '@/utils/interpolate'
import { appLabel, curatedHeroName, mechanicPickLabel, pinLabel } from '@/utils/skillLabels'

const props = defineProps<{
  picks: readonly MechanicPick[]
  // Every hero the faction and class filters leave.
  heroes: readonly CharacterType[]
  lang: AppLocale
}>()

const emit = defineEmits<{
  show: [hero: CharacterType]
  point: [hero: CharacterType | null]
  clear: []
}>()

const label = (key: string): string => appLabel(key, props.lang)

const title = computed(() => {
  const n = props.picks.length
  if (n === 1) return label('heroes')
  return n === 2 ? label('mechanics-with-both') : interpolate(label('mechanics-with-all'), { n })
})

const full = computed(() =>
  props.heroes.filter((hero) => props.picks.every((pick) => matchesMechanic(hero, pick))),
)

// The more of the picks, then the more heroes, the higher a part stands.
const parts = computed(() => {
  const byPicks = new Map<string, { picks: MechanicPick[]; heroes: CharacterType[] }>()
  for (const hero of props.heroes) {
    const picks = props.picks.filter((pick) => matchesMechanic(hero, pick))
    if (picks.length === 0 || picks.length === props.picks.length) continue
    const key = picks.map(pickKey).join()
    const part = byPicks.get(key) ?? { picks, heroes: [] }
    byPicks.set(key, part)
    part.heroes.push(hero)
  }
  return [...byPicks]
    .map(([key, { picks, heroes }]) => ({
      key,
      heroes,
      size: picks.length,
      title: interpolate(label('mechanics-only'), {
        mechanics: picks.map((pick) => mechanicPickLabel(pick, props.lang)).join(' + '),
      }),
    }))
    .sort((a, b) => b.size - a.size || b.heroes.length - a.heroes.length)
})

const source = (hero: CharacterType, pick: MechanicPick): string =>
  isEnergyPick(pick)
    ? String(totalEnergy(hero))
    : pickPins(hero.tags, pick)
        .map((pin) => pinLabel(pin, props.lang))
        .join(', ')

const chipsFor = (hero: CharacterType): TagPick[] => usablePicks(hero.tags, tagPicksOf(props.picks))

const pointAt = (event: PointerEvent, hero: CharacterType): void => {
  if (event.pointerType === 'mouse') emit('point', hero)
}
</script>

<template>
  <div>
    <div class="head">
      <h2 aria-live="polite">
        {{ title }} <span class="count">{{ full.length }}</span>
      </h2>
      <button type="button" class="link-button" @click="emit('clear')">
        {{ label('clear') }}
      </button>
    </div>
    <div class="cards" @pointerleave="emit('point', null)">
      <!-- The portrait is the button; a click anywhere on the card reaches here. -->
      <div
        v-for="hero in full"
        :key="hero.id"
        class="card"
        @click="emit('show', hero)"
        @pointerenter="pointAt($event, hero)"
      >
        <CharacterIcon
          :character="hero"
          hide-tooltip
          inspectable
          :inspect-chips="chipsFor(hero)"
          :alt="curatedHeroName(hero.name, lang)"
        />
        <div class="text">
          <span class="name">{{ curatedHeroName(hero.name, lang) }}</span>
          <span v-for="pick in picks" :key="pickKey(pick)" class="source">
            <span v-if="picks.length > 1" class="mechanic">{{
              mechanicPickLabel(pick, lang)
            }}</span>
            {{ source(hero, pick) }}
          </span>
        </div>
      </div>
    </div>
    <section v-for="part in parts" :key="part.key" class="part">
      <h3>
        {{ part.title }} <span class="count">{{ part.heroes.length }}</span>
      </h3>
      <GuideMechanicsHeroes
        :heroes="part.heroes"
        :chips-for
        :lang
        @show="emit('show', $event)"
        @point="emit('point', $event)"
      />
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

.count {
  margin-left: 4px;
  font-size: 0.85em;
  font-weight: 400;
  color: var(--reading-muted);
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(186px, 1fr));
  gap: 7px;
}

.card {
  --hero-icon-size: 38px;
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr);
  align-items: center;
  gap: 9px;
  padding: 7px 9px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-medium);
  background: rgba(255, 255, 255, 0.035);
  cursor: pointer;
}

.card:hover {
  border-color: var(--color-accent);
}

.card :deep(.character-wrapper) {
  margin-top: 0;
}

.card :deep(.character-display) {
  box-shadow: 0 0 0 2px #fff;
  cursor: pointer;
}

.text {
  display: grid;
  font-size: var(--reading-small-size);
  line-height: 1.35;
  color: var(--reading-muted);
}

.name {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--reading-text);
}

.mechanic {
  color: var(--color-accent);
}

.part h3 {
  margin: var(--spacing-xl) 0 var(--spacing-sm);
}

@media (max-width: 768px) {
  .head .link-button {
    min-height: 36px;
  }
}
</style>
