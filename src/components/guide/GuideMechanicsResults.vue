<script setup lang="ts" generic="Tab extends string">
/* The right side of the Mechanics guide: the heroes, then the units and items of
   each kind, all by which of the picks they have, under tabs that leave one kind.
   The skills that carry the picks show under the mouse, and on the card of one,
   the default slot. */

import { computed, nextTick, useId, useTemplateRef, watch } from 'vue'

import GuideMechanicsIcons from '@/components/guide/GuideMechanicsIcons.vue'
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
import { isItem, type MechanicEntry } from '@/utils/mechanicEntries'
import { placeLabels, type MechanicItem } from '@/utils/mechanicItems'
import { appLabel, mechanicLabel, mechanicPickLabel, pinLabel } from '@/utils/skillLabels'

const props = defineProps<{
  picks: readonly MechanicPick[]
  // Each with how many have every pick. None shows no tabs.
  tabs: readonly { key: Tab; label: string; count: number }[]
  // Each has at least one of the picks, if there are any.
  heroes: readonly CharacterType[]
  // The kinds below the heroes, each item with at least one of the picks.
  shelves: readonly { key: string; label: string; items: readonly MechanicItem[] }[]
  // What a mechanic pointed at lights; null lights nothing.
  lit: ReadonlySet<Tagged> | null
  // The one whose card is open.
  open: MechanicEntry | null
  // The tags its skills open on.
  chipsFor: (entry: MechanicEntry) => TagPick[]
  lang: AppLocale
}>()

const emit = defineEmits<{
  show: [entry: MechanicEntry]
  read: [entry: MechanicEntry]
  point: [tagged: Tagged | null]
}>()

const tab = defineModel<Tab>('tab', { required: true })

const label = (key: string): string => appLabel(key, props.lang)

// The more of the picks, then the more of them, the higher a group stands. The one with
// every pick is there even with nothing in it.
function groupsOf<T extends MechanicEntry>(entries: readonly T[]) {
  const keyOf = (picks: readonly MechanicPick[]): string => picks.map(pickKey).join()
  const byPicks = new Map<string, { picks: readonly MechanicPick[]; entries: T[] }>([
    [keyOf(props.picks), { picks: props.picks, entries: [] }],
  ])
  for (const entry of entries) {
    const picks = props.picks.filter((pick) => matchesMechanic(entry, pick))
    const key = keyOf(picks)
    const group = byPicks.get(key) ?? { picks, entries: [] }
    byPicks.set(key, group)
    group.entries.push(entry)
  }
  return [...byPicks]
    .map(([key, group]) => ({ key, ...group }))
    .sort((a, b) => b.picks.length - a.picks.length || b.entries.length - a.entries.length)
}
const showsHeroes = computed(() => props.heroes.length > 0 || props.shelves.length === 0)
const shown = computed(() => [
  ...(showsHeroes.value
    ? [{ key: 'heroes', label: label('heroes'), groups: groupsOf(props.heroes) }]
    : []),
  ...props.shelves.map(({ key, label, items }) => ({ key, label, groups: groupsOf(items) })),
])
// A tab that leaves one kind already names it, with the number.
const named = computed(() => props.tabs.length > 0 && tab.value !== 'all')

const source = (entry: MechanicEntry, pick: MechanicPick): string => {
  if (isItem(entry)) return isEnergyPick(pick) ? '' : placeLabels(entry, pick, props.lang)
  if (isEnergyPick(pick)) return String(totalEnergy(entry))
  return pickPins(entry.tags, pick)
    .map((pin) => pinLabel(pin, props.lang))
    .join(', ')
}

const notesFor = (entry: MechanicEntry): { label: string; value: string }[] =>
  props.picks
    .filter((pick) => matchesMechanic(entry, pick))
    .map((pick) => ({
      label: mechanicLabel(pickKey(pick), props.lang),
      value: source(entry, pick),
    }))
    .filter(({ value }) => value)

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
  const only = props.tabs.length === 0 ? shown.value[0] : undefined
  if (only) return `${only.label} ${only.groups[0]?.entries.length ?? 0}`
  const open = props.tabs.find(({ key }) => key === tab.value)
  return open ? `${open.label} ${open.count}` : ''
})
</script>

<template>
  <div>
    <p class="visually-hidden" aria-live="polite" aria-atomic="true">{{ summary }}</p>
    <div
      v-if="tabs.length > 0"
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
    <div :id="`${uid}-results`" :role="tabs.length > 0 ? 'tabpanel' : undefined">
      <section v-for="shelf in shown" :key="shelf.key" class="shelf">
        <h2 :class="{ 'visually-hidden': named }">
          {{ shelf.label }}
          <span v-if="shelf.groups.length === 1" class="count">{{
            shelf.groups[0]?.entries.length
          }}</span>
        </h2>
        <section v-for="group in shelf.groups" :key="group.key" class="group">
          <h3 v-if="shelf.groups.length > 1">
            <span
              v-for="pick in picks"
              :key="pickKey(pick)"
              class="pick"
              :class="{ missing: !group.picks.includes(pick) }"
              :aria-hidden="!group.picks.includes(pick)"
              >{{ mechanicPickLabel(pick, lang) }}</span
            >
            <span class="count">{{ group.entries.length }}</span>
          </h3>
          <GuideMechanicsIcons
            :entries="group.entries"
            :lit
            :chips-for
            :notes-for
            :open
            :lang
            @show="emit('show', $event)"
            @read="emit('read', $event)"
            @point="emit('point', $event)"
          >
            <slot />
          </GuideMechanicsIcons>
        </section>
      </section>
    </div>
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-md);
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
}

.tab {
  flex: none;
  padding: 0 0 5px;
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
  .tab {
    min-height: 40px;
  }
}
</style>
