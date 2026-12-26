<script setup lang="ts">
/* Mechanics entry on the guide index: one tile per mechanic of the filter
   menus, opening the mechanics page, which holds them all, with it picked. */

import { RouterLink } from 'vue-router'

import GuidePortrait from '@/components/guide/GuidePortrait.vue'
import LinkHeading from '@/components/ui/LinkHeading.vue'
import { guidePath } from '@/lib/guide'
import {
  ENERGY_DEFAULT,
  ENERGY_KEY,
  inMenus,
  matchesMechanic,
  toMechanicQuery,
  type MechanicPick,
} from '@/lib/mechanics'
import { tagPick } from '@/lib/tags'
import type { AppLocale } from '@/lib/types/i18n'
import { interpolate } from '@/utils/interpolate'
import { appLabel, mechanicPickLabel } from '@/utils/skillLabels'
import { loadMechanicGroups, loadTagVocabulary } from '@/utils/tagData'

const props = defineProps<{ lang: AppLocale }>()

// Portraits per tile; the page lists every hero.
const PREVIEW = 4

const label = (key: string): string => appLabel(key, props.lang)
const page = guidePath('mechanics')

// A tile shows the heroes its pick leaves on the page, which for energy are the
// ones above the starting value.
const vocabulary = loadTagVocabulary()
const small = loadMechanicGroups().filter((group) => inMenus(group.key))
const tiles = small.map((group) => {
  const pick: MechanicPick =
    group.key === ENERGY_KEY ? { energyAbove: ENERGY_DEFAULT } : tagPick(group.key, vocabulary)
  const heroes = group.characters.filter((hero) => matchesMechanic(hero, pick))
  return {
    key: group.key,
    pick,
    query: toMechanicQuery(pick),
    heroes: heroes.slice(0, PREVIEW).map((c) => c.name),
    count: heroes.length,
  }
})
</script>

<template>
  <article class="page-panel guide-panel">
    <div class="content link-area">
      <LinkHeading :to="page">{{ label('mechanics') }}</LinkHeading>
      <p class="guide-blurb">{{ label('guide-mechanics-blurb') }}</p>
      <div class="tiles">
        <RouterLink
          v-for="tile in tiles"
          :key="tile.key"
          class="tile"
          :to="{ path: page, query: tile.query }"
        >
          <span class="tile-name">{{ mechanicPickLabel(tile.pick, lang) }}</span>
          <span class="stack">
            <GuidePortrait v-for="slug in tile.heroes" :key="slug" :slug :lang />
          </span>
          <span class="tile-count">{{ interpolate(label('hero-count'), { n: tile.count }) }}</span>
        </RouterLink>
      </div>
    </div>
  </article>
</template>

<style scoped>
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 10px;
  margin-top: 14px;
}

.tile {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-areas:
    'name name'
    'stack count';
  align-items: center;
  gap: 8px 10px;
  padding: 10px 12px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #fff;
  text-decoration: none;
  transition: border-color 0.15s;
}
.tile:hover {
  border-color: color-mix(in srgb, var(--color-accent) 50%, transparent);
  color: #fff;
  text-decoration: none;
}

.tile-name {
  grid-area: name;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stack {
  grid-area: stack;
  display: inline-flex;
  padding-left: 2px;
}
.stack .disc + .disc {
  margin-left: -9px;
}

.tile-count {
  grid-area: count;
  justify-self: end;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.5);
}

@container (max-width: 560px) {
  .tiles {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .tile {
    padding: 8px 10px;
  }
  .tile-name {
    font-size: 12.5px;
  }
}
</style>
