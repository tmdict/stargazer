<script setup lang="ts" generic="Tab extends string">
/* The right side of the Mechanics guide: with nothing picked every hero, else
   the heroes by which of the picks they have, then the units and items that
   have all of them, under tabs that leave one kind. The skills that carry the
   picks show under the mouse, and on the hero's own card, the default slot. */

import { computed, nextTick, useId, useTemplateRef, watch } from 'vue'

import GuideMechanicsHeroes from '@/components/guide/GuideMechanicsHeroes.vue'
import GuideMechanicsItem from '@/components/guide/GuideMechanicsItem.vue'
import {
  isEnergyPick,
  matchesMechanic,
  pickKey,
  totalEnergy,
  type MechanicPick,
  type Tagged,
} from '@/lib/mechanics'
import { pickPins } from '@/lib/tags'
import type { CharacterType } from '@/lib/types/character'
import type { AppLocale } from '@/lib/types/i18n'
import type { TagPick } from '@/lib/types/skill'
import { openTabOnKey } from '@/utils/keyboard'
import type { MechanicItem } from '@/utils/mechanicItems'
import { appLabel, mechanicLabel, mechanicPickLabel, pinLabel } from '@/utils/skillLabels'

const props = defineProps<{
  picks: readonly MechanicPick[]
  // Shown while something is picked, each with how many have every pick.
  tabs: readonly { key: Tab; label: string; count: number }[]
  // Each has at least one of the picks, if there are any.
  heroes: readonly CharacterType[]
  // The kinds below the heroes, each item with every pick.
  shelves: readonly { key: string; label: string; items: readonly MechanicItem[] }[]
  // What a mechanic pointed at lights; null lights nothing.
  lit: ReadonlySet<Tagged> | null
  // The hero whose card is open.
  open: CharacterType | null
  // The tags a hero's skills open on.
  chipsFor: (hero: CharacterType) => TagPick[]
  lang: AppLocale
}>()

const emit = defineEmits<{
  show: [hero: CharacterType]
  point: [tagged: Tagged | null]
  clear: []
}>()

const tab = defineModel<Tab>('tab', { required: true })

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
const showsHeroes = computed(() => props.heroes.length > 0 || props.shelves.length === 0)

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

const pointAt = (event: PointerEvent, item: MechanicItem): void => {
  if (event.pointerType === 'mouse') emit('point', item)
}

const uid = useId()
const onTabKey = (event: KeyboardEvent): void =>
  openTabOnKey(
    event,
    props.tabs.map(({ key }) => key),
    (key) => (tab.value = key as Tab),
  )

// A phone's row of tabs scrolls sideways, and the open tab may change by itself.
const strip = useTemplateRef<HTMLElement>('strip')
watch(tab, async () => {
  await nextTick()
  const el = strip.value?.querySelector<HTMLElement>('[aria-selected="true"]')
  if (!strip.value || !el) return
  const { left, right } = strip.value.getBoundingClientRect()
  const at = el.getBoundingClientRect()
  strip.value.scrollLeft += Math.min(at.left - left, 0) + Math.max(at.right - right, 0)
})

const summary = computed(() => {
  if (props.picks.length === 0) return `${label('heroes')} ${groups.value[0]?.heroes.length}`
  const open = props.tabs.find(({ key }) => key === tab.value)
  return open ? `${open.label} ${open.count}` : ''
})
</script>

<template>
  <div>
    <p class="visually-hidden" aria-live="polite" aria-atomic="true">{{ summary }}</p>
    <div v-if="picks.length > 0" class="head">
      <div
        ref="strip"
        class="tabs"
        role="tablist"
        :aria-label="label('results')"
        @keydown="onTabKey"
      >
        <button
          v-for="entry in tabs"
          :key="entry.key"
          type="button"
          role="tab"
          class="tab"
          :aria-selected="entry.key === tab"
          :aria-controls="`${uid}-results`"
          :tabindex="entry.key === tab ? undefined : -1"
          @click="tab = entry.key"
        >
          {{ entry.label }} <span class="count">{{ entry.count }}</span>
        </button>
      </div>
      <button type="button" class="link-button" @click="emit('clear')">
        {{ label('clear') }}
      </button>
    </div>
    <div :id="`${uid}-results`" :role="picks.length > 0 ? 'tabpanel' : undefined">
      <section v-if="showsHeroes" class="shelf">
        <h2>
          {{ label('heroes') }}
          <span v-if="groups.length === 1" class="count">{{ groups[0]?.heroes.length }}</span>
        </h2>
        <section v-for="group in groups" :key="group.key" class="group">
          <h3 v-if="groups.length > 1">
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
      </section>
      <section v-for="shelf in shelves" :key="shelf.key" class="shelf">
        <h2>
          {{ shelf.label }} <span class="count">{{ shelf.items.length }}</span>
        </h2>
        <div
          class="guide-icons items"
          :class="{ 'guide-icons-lighting': lit }"
          @pointerleave="emit('point', null)"
        >
          <GuideMechanicsItem
            v-for="item in shelf.items"
            :key="`${item.kind}/${item.slug}`"
            :class="{ lit: lit?.has(item) }"
            :item
            :picks
            :lang
            @pointerenter="pointAt($event, item)"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
}

.tabs {
  display: flex;
  flex: 1;
  gap: var(--spacing-lg);
  min-width: 0;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
}

.tab {
  flex: none;
  padding: 6px 0;
  border: none;
  border-bottom: 2px solid transparent;
  background: none;
  color: var(--reading-muted);
  font: inherit;
  font-size: var(--reading-secondary-size);
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.tab:hover {
  color: var(--reading-text);
}

.tab[aria-selected='true'] {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.shelf + .shelf {
  margin-top: var(--spacing-xl);
}

.shelf h2 {
  margin: 0 0 var(--spacing-md);
  padding: 0;
  border: none;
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

/* An item's name shows in full, and a narrower column would break the longest
   words in two. */
.items {
  grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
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

.count {
  font-size: 0.85em;
  font-weight: 400;
  color: var(--reading-muted);
}

.shelf h2 .count {
  margin-left: 4px;
}

.group .count {
  margin-left: auto;
}

.tab[aria-selected='true'] .count {
  color: inherit;
}

@media (max-width: 768px) {
  .tab,
  .head .link-button {
    min-height: 40px;
  }
}
</style>
