<script setup lang="ts">
/* The left side of the Mechanics guide: every mechanic by group, in three
   columns, each with how many on the other side have it, or would once it is
   picked. The order is by how many have a mechanic at all, so a row keeps its
   place whatever is picked. */

import { useId } from 'vue'

import type { MechanicPick } from '@/lib/mechanics'
import type { TagGroup } from '@/lib/mechanicTags'
import type { AppLocale } from '@/lib/types/i18n'
import { appLabel, mechanicPickLabel } from '@/utils/skillLabels'
import type { MechanicSide } from '@/utils/tagData'

const props = defineProps<{
  sides: readonly MechanicSide[]
  plainPick: (key: string) => MechanicPick
  // How many heroes and items a pick would leave in the open tab.
  counts: ReadonlyMap<string, number>
  picked: ReadonlySet<string>
  // The mechanics of the hero open, or of what is pointed at; null lights none.
  lit: ReadonlySet<string> | null
  // The ones a search found, each with the other name it was found by, if any,
  // and the rest left out; null lists all.
  found: ReadonlyMap<string, string | undefined> | null
  lang: AppLocale
}>()

const emit = defineEmits<{
  toggle: [key: string]
  point: [key: string | null]
}>()

const uid = useId()
const groupId = (group: TagGroup): string => `${uid}-${group}`

const shownKeys = (keys: readonly string[]): string[] =>
  props.found ? keys.filter((key) => props.found!.has(key)) : [...keys]
const isShown = (keys: readonly string[]): boolean => shownKeys(keys).length > 0

const pointAt = (event: PointerEvent, key: string): void => {
  if (event.pointerType === 'mouse') emit('point', key)
}

const jumpTo = (group: TagGroup): void => {
  document.getElementById(groupId(group))?.scrollIntoView({ block: 'start' })
}
</script>

<template>
  <div class="list" :class="{ lighting: lit }">
    <nav v-if="!found" class="jump" :aria-label="appLabel('mechanics', lang)">
      <template v-for="side in sides" :key="side.key">
        <button
          v-for="{ group } in side.groups"
          :key="group"
          type="button"
          class="jump-to"
          @click="jumpTo(group)"
        >
          {{ appLabel(`mechanics-group-${group}`, lang) }}
        </button>
      </template>
    </nav>
    <div class="sides" @pointerleave="emit('point', null)">
      <section
        v-for="side in sides"
        v-show="side.groups.some(({ keys }) => isShown(keys))"
        :key="side.key"
        class="side"
      >
        <h2>{{ appLabel(side.key, lang) }}</h2>
        <div
          v-for="{ group, keys } in side.groups"
          v-show="isShown(keys)"
          :key="group"
          class="group"
        >
          <h3 :id="groupId(group)">{{ appLabel(`mechanics-group-${group}`, lang) }}</h3>
          <div class="rows">
            <button
              v-for="key in shownKeys(keys)"
              :key
              type="button"
              class="row"
              :class="{
                none: !counts.get(key),
                lit: lit?.has(key),
                outlined: lit?.has(key) && !picked.has(key),
              }"
              :data-mechanic="key"
              :aria-pressed="picked.has(key)"
              @click="emit('toggle', key)"
              @pointerenter="pointAt($event, key)"
            >
              <span class="name">
                {{ mechanicPickLabel(plainPick(key), lang) }}
                <small v-if="found?.get(key)">{{ found.get(key) }}</small>
              </span>
              <span class="count">{{ counts.get(key) ?? 0 }}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.sides {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 var(--spacing-lg);
  align-items: start;
}

.side h2 {
  margin: 0 0 6px;
  padding-bottom: 7px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  font-size: var(--reading-secondary-size);
}

.group h3 {
  margin: 14px 0 3px 8px;
  font-size: var(--reading-small-size);
  color: var(--color-accent);
  scroll-margin-top: 60px;
}

.side h2 + .group h3 {
  margin-top: 4px;
}

.row {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: 26px;
  margin: 1px 0;
  padding: 1px 7px;
  border: 1px solid transparent;
  border-radius: var(--radius-small);
  background: none;
  color: var(--reading-text);
  font: inherit;
  font-size: 0.875rem;
  line-height: 1.25;
  text-align: start;
  cursor: pointer;
  transition: opacity var(--transition-fast);
}

.name {
  flex: 1;
  min-width: 0;
  opacity: var(--reading-text-opacity);
}

.name small {
  color: var(--reading-muted);
  font-size: var(--reading-small-size);
}

.count {
  color: var(--reading-muted);
  font-size: var(--reading-small-size);
  font-variant-numeric: tabular-nums;
}

.row:hover {
  background: rgba(255, 255, 255, 0.08);
}

.row.none {
  opacity: 0.4;
}

.row[aria-pressed='true'] {
  background: var(--color-accent-active);
  color: #fff;
  font-weight: 600;
}

.row[aria-pressed='true'] > * {
  color: inherit;
  opacity: 1;
}

.lighting .row:not(.none) {
  opacity: 0.5;
}

.lighting .row.lit {
  opacity: 1;
}

.row.outlined {
  border: 1px dashed var(--color-accent);
}

/* Outlined rows that touch share the line between them. On a phone's two columns the
   row below is the second one after. */
@media (min-width: 769px) {
  .row.outlined:has(+ .outlined) {
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
  }

  .row.outlined + .outlined {
    border-top-color: transparent;
    border-top-left-radius: 0;
    border-top-right-radius: 0;
  }
}

@media (max-width: 768px) {
  .row.outlined:has(+ .row + .outlined) {
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
  }

  .row.outlined + .row + .outlined {
    border-top-color: transparent;
    border-top-left-radius: 0;
    border-top-right-radius: 0;
  }
}

.jump {
  display: none;
}

@container (max-width: 960px) {
  .sides {
    display: block;
    columns: 2;
    column-gap: var(--spacing-lg);
  }

  .side {
    margin-bottom: var(--spacing-xl);
  }

  .group {
    break-inside: avoid;
  }

  .side h2 {
    break-after: avoid;
  }
}

@media (max-width: 768px) {
  .sides {
    columns: auto;
  }

  .rows {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2px var(--spacing-md);
  }

  .row {
    min-height: 40px;
    margin: 0;
  }

  .side h2 {
    font-size: var(--reading-heading-size);
  }

  .group h3 {
    margin-top: 16px;
    font-size: var(--reading-secondary-size);
  }

  .jump {
    position: sticky;
    top: 0;
    z-index: 2;
    display: flex;
    gap: var(--phone-control-gap);
    margin: 0 calc(-1 * var(--controls-inset)) var(--spacing-md);
    padding: var(--spacing-sm) var(--controls-inset);
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scrollbar-width: none;
    background: var(--color-bg-reading);
  }

  .jump-to {
    flex: none;
    min-height: var(--phone-control-height);
    padding: 0 var(--phone-control-padding);
    border: 1.5px solid var(--chip-dark-border-color);
    border-radius: 999px;
    background: none;
    color: var(--reading-text);
    font: inherit;
    font-size: var(--phone-control-font-size);
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
  }
}
</style>
