<script setup lang="ts">
/* The panel's list of one kind other than the heroes: its items as icons, each a
   link to its text on the kind's page, with the search and the filter by tag.
   Names are in the page's language, everything else in the site's. */

import { computed } from 'vue'
import { RouterLink, useRoute, type RouteLocationRaw } from 'vue-router'

import CharacterFilterStrip from '@/components/CharacterFilterStrip.vue'
import CharacterIcon from '@/components/CharacterIcon.vue'
import PageControls from '@/components/ui/PageControls.vue'
import { useListFilters } from '@/composables/useCharacterFilters'
import { skillKindPath, type SkillKind } from '@/lib/skillKinds'
import { skillPath } from '@/lib/skillPath'
import type { SkillLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { itemName, type SkillItem } from '@/utils/skillItems'
import { duelHeroSources, groupItems } from '@/utils/skillKindWords'
import { heroDisplayName } from '@/utils/skillLabels'

const props = defineProps<{
  kind: SkillKind
  // The language of the page, which the names are in and a hero's link opens.
  lang: SkillLocale
  items: readonly SkillItem[]
  // The item the address links to.
  linked: string
  // Whether the kind's items are here, or could not be loaded. The heroes of
  // Honor Duel's shop, known from the start, wait for the units above them.
  loaded: boolean
  failed: boolean
}>()

const i18n = useI18nStore()
const route = useRoute()
const linkTo = ({ slug }: SkillItem): RouteLocationRaw => ({
  path: skillKindPath(props.lang, props.kind),
  hash: `#${slug}`,
  query: route.meta.skillKind === props.kind ? route.query : {},
})

const sources = computed(() =>
  props.kind === 'hd-units' ? duelHeroSources(i18n.currentLocale) : [],
)
// A phantimal's faction and class are in its text: five need no icons to choose by.
const listed = computed(() => [
  ...props.items.map((item) => ({
    item,
    tags: item.tags ?? {},
    ...(props.kind === 'hd-units' && { faction: item.faction }),
  })),
  ...sources.value.flatMap(({ heroes }) => heroes),
])
const { factionFilter, classFilter, mechanicFilter, mechanicPool, filtered } =
  useListFilters(listed)
const groups = computed(() =>
  groupItems(
    filtered.value.flatMap((entry) => ('item' in entry ? [entry.item] : [])),
    i18n.currentLocale,
  ),
)
const heroSources = computed(() => {
  const left = new Set<unknown>(filtered.value)
  return sources.value
    .map((source) => ({ ...source, heroes: source.heroes.filter((hero) => left.has(hero)) }))
    .filter(({ heroes }) => heroes.length > 0)
})
</script>

<template>
  <div class="kind-panel">
    <PageControls>
      <CharacterFilterStrip
        v-model:faction-filter="factionFilter"
        v-model:class-filter="classFilter"
        v-model:mechanic-filter="mechanicFilter"
        :characters="listed"
        :mechanic-pool
        search
        mixed
        menus-place="top"
      />

      <p v-if="failed && !loaded" class="load-failed">
        {{ i18n.t('app.skill-load-failed') }}
      </p>
      <div v-if="loaded" class="icon-groups">
        <section v-for="group in groups" :key="group.title" class="icon-group">
          <h3 v-if="group.title" class="seasonal-title">{{ group.title }}</h3>
          <div class="fill-grid seasonal-cells" :lang>
            <RouterLink
              v-for="item in group.items"
              :key="item.slug"
              :to="linkTo(item)"
              class="seasonal-cell"
              :class="{ linked: item.slug === linked }"
            >
              <span class="round-icon" :style="{ background: item.backdrop }">
                <img
                  v-if="item.image"
                  :src="item.image"
                  alt=""
                  :class="{ cutout: item.cutout }"
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
              </span>
              <span class="seasonal-cell-name">
                {{ itemName(item, lang, i18n.currentLocale) }}
              </span>
            </RouterLink>
          </div>
        </section>

        <section v-for="source in heroSources" :key="source.title" class="icon-group">
          <h3 class="seasonal-title">{{ source.title }}</h3>
          <div class="fill-grid seasonal-cells" :lang>
            <RouterLink
              v-for="hero in source.heroes"
              :key="hero.id"
              :to="skillPath(lang, hero.name)"
              class="seasonal-cell"
            >
              <CharacterIcon :character="hero" in-link hide-tooltip show-outfit alt="" />
              <span class="seasonal-cell-name">{{ heroDisplayName(hero.name, lang) }}</span>
            </RouterLink>
          </div>
        </section>
      </div>
    </PageControls>
  </div>
</template>

<style scoped>
.kind-panel {
  display: flex;
  flex-direction: column;
  gap: var(--picker-row-gap);
}

.load-failed {
  margin: 0;
  color: var(--color-text-secondary);
}

.seasonal-cell {
  text-decoration: none;
  cursor: pointer;
}

.seasonal-cell .round-icon {
  margin-top: var(--spacing-xs);
  transition: transform var(--transition-fast);
}

.seasonal-cell:hover .round-icon {
  transform: scale(1.05);
}

.round-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.round-icon img.cutout {
  object-fit: contain;
}

/* The icon's border is the inner 2px of the ring. */
.linked .round-icon {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 calc(var(--picked-ring-width) - 2px) var(--color-primary);
}
</style>
