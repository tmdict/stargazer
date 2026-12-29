<script setup lang="ts">
/* Guide page for Honor Duel interactions: how heroes' skills, equipment and
   artifacts behave with the mode's own rules. The parts about the mode itself
   come first, then one view at a time: heroes, equipment or artifacts, a part
   for each with a row of pictures to jump by. Every part stays in the page
   whichever view shows, and a link to a part opens its view. A part's text is
   written per language (content/hd). */

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useTemplateRef,
  watch,
  type Component,
} from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

import GuideHead from '@/components/guide/GuideHead.vue'
import GuidePortrait from '@/components/guide/GuidePortrait.vue'
import DuelItemDisc from '@/components/hd/DuelItemDisc.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import FilterChip from '@/components/ui/FilterChip.vue'
import TextParts from '@/components/ui/TextParts.vue'
import { DUEL_HERO_PARTS, DUEL_ITEM_PARTS } from '@/lib/hd/interactions'
import { skillPath } from '@/lib/skillPath'
import type { HonorDuelItem } from '@/lib/types/honorDuel'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { setupDuelInteractionsContentMeta } from '@/utils/contentMeta'
import { duelItemByName, duelItemName } from '@/utils/duelCatalog'
import { interpolateParts } from '@/utils/interpolate'
import { formatToCamelCase } from '@/utils/nameFormatting'
import { curatedHeroName, gameLabel } from '@/utils/skillLabels'

import '@/styles/content.css'
import '@/styles/guide.css'

// In the page's own bundle, so it pre-renders with its text.
const PARTS = import.meta.glob<Component>('@/content/hd/{general,hero,item}/**/*.vue', {
  eager: true,
  import: 'default',
})

const VIEWS = ['heroes', 'equipment', 'artifacts'] as const
const ITEM_VIEWS = ['equipment', 'artifacts'] as const
type View = (typeof VIEWS)[number]

const i18n = useI18nStore()
const lang = computed(() => i18n.currentLocale)
setupDuelInteractionsContentMeta(lang)

// The portraits come from the hero data, in the pre-rendered page too.
useGameDataStore().initializeContentData()

const intro = computed(() =>
  interpolateParts(i18n.t('app.duel-interactions-intro'), {
    skillPage: [{ text: i18n.t('app.skill-page'), to: '/skills' }],
  }),
)

const general = computed(() =>
  Object.keys(PARTS)
    .filter((path) => path.startsWith('/src/content/hd/general/'))
    .filter((path) => path.endsWith(`.${lang.value}.vue`))
    .sort()
    .map((path) => PARTS[path]),
)

const heroes = computed(() => {
  const collator = new Intl.Collator(lang.value)
  return Object.keys(DUEL_HERO_PARTS)
    .map((slug) => ({
      slug,
      name: curatedHeroName(slug, lang.value),
      part: PARTS[`/src/content/hd/hero/${slug}/${formatToCamelCase(slug)}.${lang.value}.vue`],
    }))
    .sort((a, b) => collator.compare(a.name, b.name))
})

const items = computed(() => {
  const collator = new Intl.Collator(lang.value)
  return Object.entries(DUEL_ITEM_PARTS)
    .flatMap(([key, others]) => {
      const about = [key, ...others]
        .map(duelItemByName)
        .filter((item): item is HonorDuelItem => item !== null)
        .map((item) => ({ item, name: duelItemName(item, lang.value) }))
      const first = about[0]
      if (!first) return []
      const view: View = first.item.kind === 'equipment' ? 'equipment' : 'artifacts'
      const part = PARTS[`/src/content/hd/item/${key}/${formatToCamelCase(key)}.${lang.value}.vue`]
      return [{ key, about, name: first.name, view, part }]
    })
    .sort((a, b) => collator.compare(a.name, b.name))
})

const itemsOf = (wanted: View) => items.value.filter((part) => part.view === wanted)

const labels = computed<Record<View, string>>(() => ({
  heroes: i18n.t('app.heroes'),
  equipment: gameLabel('equipment', lang.value),
  artifacts: gameLabel('duel-artifact', lang.value),
}))
const counts = computed<Record<View, number>>(() => ({
  heroes: heroes.value.length,
  equipment: itemsOf('equipment').length,
  artifacts: itemsOf('artifacts').length,
}))

const view = ref<View>('heroes')

// The pinned bar is taller where its chips wrap, and a part that is scrolled
// to has to clear it, so the gap above a part follows its height.
const bar = useTemplateRef<HTMLElement>('bar')
const lists = useTemplateRef<HTMLElement>('lists')
const barHeight = ref(0)
const measureBar = (): void => {
  barHeight.value = bar.value?.offsetHeight ?? 0
}
const barWatch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measureBar)
onBeforeUnmount(() => barWatch?.disconnect())

// The view follows the address, so Back, a reload and a copied link open the
// one that was showing: the hash is a part's id, or a view's own name once a
// chip has picked it. A part in a view that is not showing has no place on the
// page to scroll to, so its view opens first. The hash is read after mount, as
// the baked page has none.
const route = useRoute()
const router = useRouter()
const isView = (id: string): id is View => VIEWS.some((key) => key === id)
const viewOf = (id: string): View | undefined => {
  if (isView(id)) return id
  if (Object.hasOwn(DUEL_HERO_PARTS, id)) return 'heroes'
  return items.value.find((part) => part.key === id)?.view
}
const show = async (wanted: View): Promise<void> => {
  view.value = wanted
  await nextTick()
  measureBar()
  await nextTick()
}
const openHash = async (): Promise<void> => {
  const id = route.hash.slice(1)
  const wanted = id ? viewOf(id) : VIEWS[0]
  if (!wanted) return
  await show(wanted)
  if (!isView(id)) document.getElementById(id)?.scrollIntoView()
}
const showView = async (key: View): Promise<void> => {
  await router.replace({ query: route.query, hash: `#${key}` })
  await show(key)
  // A reader far down one list would otherwise land as far down the next.
  // Only a chip does this: Back to a view keeps the place the reader left.
  const top = lists.value?.getBoundingClientRect().top ?? barHeight.value
  if (top < barHeight.value) window.scrollBy(0, top - barHeight.value)
}
onMounted(() => {
  measureBar()
  if (bar.value) barWatch?.observe(bar.value)
  void openHash()
  watch(() => route.hash, openHash)
})
</script>

<template>
  <main class="tool-page">
    <GuideHead :title="i18n.t('app.duel-interactions-title')">{{
      i18n.t('app.by-toto')
    }}</GuideHead>
    <article class="page-panel guide-panel">
      <div class="content" :style="barHeight ? { '--bar-height': `${barHeight}px` } : undefined">
        <p><TextParts :parts="intro" /></p>

        <section v-for="(part, index) in general" :key="index">
          <component :is="part" />
        </section>

        <div ref="bar" class="guide-bar">
          <div class="views" role="group" :aria-label="i18n.t('app.duel-interactions-title')">
            <FilterChip
              v-for="key in VIEWS"
              :key
              dark
              :label="labels[key]"
              :count="counts[key]"
              :active="view === key"
              @click="showView(key)"
            />
          </div>
          <nav v-show="view === 'heroes'" class="jump" :aria-label="labels.heroes">
            <a
              v-for="hero in heroes"
              :key="hero.slug"
              :href="`#${hero.slug}`"
              :aria-label="hero.name"
            >
              <GuidePortrait :slug="hero.slug" :lang :size="36" />
            </a>
          </nav>
          <nav
            v-for="wanted in ITEM_VIEWS"
            v-show="view === wanted"
            :key="wanted"
            class="jump"
            :aria-label="labels[wanted]"
          >
            <template v-for="part in itemsOf(wanted)" :key="part.key">
              <a
                v-for="{ item, name } in part.about"
                :key="item.item.name"
                :href="`#${part.key}`"
                :aria-label="name"
              >
                <DuelItemDisc :item :size="36" />
              </a>
            </template>
          </nav>
        </div>

        <div ref="lists">
          <div v-show="view === 'heroes'">
            <section v-for="hero in heroes" :id="hero.slug" :key="hero.slug" class="part">
              <h2>
                <GuidePortrait :slug="hero.slug" :lang :size="32" />
                <span>{{ hero.name }}</span>
                <RouterLink class="skills" :to="skillPath(lang, hero.slug)">
                  {{ i18n.t('app.skills') }} ›
                </RouterLink>
              </h2>
              <component :is="hero.part" />
            </section>
          </div>

          <div v-for="wanted in ITEM_VIEWS" v-show="view === wanted" :key="wanted">
            <section v-for="part in itemsOf(wanted)" :id="part.key" :key="part.key" class="part">
              <h2 class="items">
                <DuelItemName
                  v-for="{ item } in part.about"
                  :key="item.item.name"
                  :name="item.item.name"
                  heading
                />
              </h2>
              <component :is="part.part" />
            </section>
          </div>
        </div>
      </div>
    </article>
  </main>
</template>

<style scoped>
.views {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.jump {
  display: flex;
  gap: 10px;
  margin: -2px;
  padding: 2px;
  overflow-x: auto;
  scrollbar-width: none;
}

.jump a {
  display: flex;
  flex: none;
  border-radius: 50%;
}

.jump a:hover {
  --disc-ring: var(--color-accent);
}

.part {
  scroll-margin-top: calc(var(--bar-height, 89px) + 23px);
}

.part h2 {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.part h2.items {
  column-gap: 18px;
}

.part h2 .skills {
  margin-left: auto;
  font-size: var(--reading-small-size);
  font-weight: 500;
}

.part :deep(.duel-items) {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  margin: 10px 0;
  padding: 0;
  list-style: none;
}

.part :deep(.duel-items li) {
  margin: 0;
}

.part :deep(.duel-items .reading-meta) {
  margin-left: 6px;
}
</style>
