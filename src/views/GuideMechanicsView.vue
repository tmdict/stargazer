<script setup lang="ts">
/* The Mechanics guide, two sides that answer each other: every mechanic on the
   left, the heroes on the right. A mechanic picked leaves the heroes who have
   it, and a hero shown lights their mechanics. On a phone one side shows at a
   time. */

import {
  computed,
  nextTick,
  onMounted,
  onScopeDispose,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import { useRoute, useRouter } from 'vue-router'

import GuideMechanicsHero from '@/components/guide/GuideMechanicsHero.vue'
import GuideMechanicsHeroes from '@/components/guide/GuideMechanicsHeroes.vue'
import GuideMechanicsList from '@/components/guide/GuideMechanicsList.vue'
import GuideMechanicsPick from '@/components/guide/GuideMechanicsPick.vue'
import GuideMechanicsResults from '@/components/guide/GuideMechanicsResults.vue'
import ControlButton from '@/components/ui/ControlButton.vue'
import FilterIcons from '@/components/ui/FilterIcons.vue'
import IconClose from '@/components/ui/IconClose.vue'
import IconSearch from '@/components/ui/IconSearch.vue'
import PageControls from '@/components/ui/PageControls.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import { useCharacterFilters } from '@/composables/useCharacterFilters'
import { useElementResize } from '@/composables/useElementResize'
import { heroInspectTarget, useInspect } from '@/composables/useInspect'
import { useMechanicPicks } from '@/composables/useMechanicPicks'
import { useNarrowViewport } from '@/composables/useNarrowViewport'
import { matchCharacterNames } from '@/composables/useSkillSearch'
import { TOTO_SITE_URL } from '@/lib/guide'
import {
  fromMechanicQuery,
  matchesMechanic,
  pickKey,
  tagPicksOf,
  type MechanicPick,
} from '@/lib/mechanics'
import { usablePicks } from '@/lib/tags'
import type { CharacterType } from '@/lib/types/character'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { setupGuideContentMeta } from '@/utils/contentMeta'
import { interpolate } from '@/utils/interpolate'
import { isComposing } from '@/utils/keyboard'
import { matchMechanics } from '@/utils/mechanicSearch'
import { appLabel, curatedHeroName } from '@/utils/skillLabels'
import { loadMechanicSides, loadTagVocabulary } from '@/utils/tagData'

import '@/styles/content.css'
import '@/styles/guide.css'

const i18n = useI18nStore()
const lang = computed(() => i18n.currentLocale)
const label = (key: string): string => appLabel(key, lang.value)
setupGuideContentMeta(lang, 'mechanics')

// SSG-safe: the hero data loads eagerly, so the list and every hero bake into
// the static HTML with nothing picked.
const gameData = useGameDataStore()
gameData.initializeContentData()

const vocabulary = loadTagVocabulary()
const sides = loadMechanicSides()
const keys = sides.flatMap(({ groups }) => groups.flatMap((group) => group.keys))
const heroes = gameData.characters.filter((hero) => !hero.placeholder)

const optionsOf = (pick: (c: CharacterType) => string) => [...new Set(heroes.map(pick))]
const factionOptions = optionsOf((c) => c.faction)
const classOptions = optionsOf((c) => c.class)
const {
  factionFilter,
  classFilter,
  filteredCharacters: pool,
} = useCharacterFilters(shallowRef(heroes))

const { picks, plainPick, add, toggle, toggleModifier, setEnergy, remove, clear, open, matches } =
  useMechanicPicks(vocabulary)
const picked = computed(() => new Set(picks.value.map(pickKey)))
const matching = computed(() => pool.value.filter(matches))
const counts = computed(
  () =>
    new Map(
      keys.map((key) => {
        const pick = plainPick(key)
        return [key, matching.value.filter((hero) => matchesMechanic(hero, pick)).length]
      }),
    ),
)

// The heroes a pick's own chips count in.
const leftByOthers = (key: string): CharacterType[] =>
  pool.value.filter((hero) =>
    picks.value.every((pick) => pickKey(pick) === key || matchesMechanic(hero, pick)),
  )

const query = ref('')
const searched = computed(() => query.value.trim())
const foundMechanics = computed(() =>
  searched.value
    ? matchMechanics(searched.value, keys, lang.value)
    : new Map<string, string | undefined>(),
)
const foundHeroes = computed(() => {
  if (!searched.value) return []
  const names = matchCharacterNames(searched.value)
  return pool.value.filter((hero) => names.has(hero.name))
})
// A search that finds no mechanic leaves the list whole, so that the mechanics
// of a hero it found can light there.
const listed = computed(() => (foundMechanics.value.size > 0 ? foundMechanics.value : null))
const nothingFound = computed(
  () => !!searched.value && !listed.value && foundHeroes.value.length === 0,
)

const shownHero = shallowRef<CharacterType | null>(null)
const pointedHero = shallowRef<CharacterType | null>(null)
const pointedKey = ref<string | null>(null)

// The heroes with nothing picked: those a search names, or else those with a
// mechanic it names.
const wall = computed(() => {
  if (foundHeroes.value.length > 0) return foundHeroes.value
  if (!listed.value) return pool.value
  const wanted = [...listed.value.keys()].map(plainPick)
  return pool.value.filter((hero) => wanted.some((pick) => matchesMechanic(hero, pick)))
})
const showsWall = computed(() => picks.value.length === 0 || foundHeroes.value.length > 0)

const litHeroes = computed(() => {
  if (!pointedKey.value) return null
  const pick = plainPick(pointedKey.value)
  return new Set(wall.value.filter((hero) => matchesMechanic(hero, pick)))
})
const litMechanics = computed(() => {
  const onlyFound = !listed.value && foundHeroes.value.length === 1 ? foundHeroes.value[0] : null
  const hero = shownHero.value ?? pointedHero.value ?? onlyFound
  return hero ? new Set(keys.filter((key) => matchesMechanic(hero, plainPick(key)))) : null
})

const phone = useNarrowViewport()
const side = ref<'mechanics' | 'heroes'>('mechanics')
const listEl = useTemplateRef<HTMLElement>('listEl')
const heroesEl = useTemplateRef<HTMLElement>('heroesEl')

// The side that ends first stays in view while the other scrolls on. One taller
// than the window stays by its end, which its own height places.
const heights = ref({ list: 0, heroes: 0 })
useElementResize(
  () => listEl.value ?? undefined,
  () => (heights.value.list = listEl.value?.offsetHeight ?? 0),
)
useElementResize(
  () => heroesEl.value ?? undefined,
  () => (heights.value.heroes = heroesEl.value?.offsetHeight ?? 0),
)

// What was pressed is gone once the other content stands in its place, so the
// focus goes to that content, and the page to its top when it is above.
async function turnToHeroes() {
  await nextTick()
  const el = heroesEl.value
  if (!el) return
  el.focus({ preventScroll: true })
  if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' })
}

function showHero(hero: CharacterType | null) {
  shownHero.value = hero
  pointedHero.value = null
  query.value = ''
  void turnToHeroes()
}

function pickFromList(key: string) {
  toggle(key)
  shownHero.value = null
  query.value = ''
}

function pickFromHero(key: string) {
  add(key)
  showHero(null)
}

// From a synergy to the heroes who bring what it is about.
function pickGivers(pick: MechanicPick) {
  open(pick)
  void turnToHeroes()
}

function showSide(next: 'mechanics' | 'heroes') {
  side.value = next
  window.scrollTo({ top: 0 })
}

// Enter takes the first thing a search shows.
function takeFirst(event: KeyboardEvent) {
  if (isComposing(event)) return
  const [key] = foundMechanics.value.keys()
  if (key) pickFromList(key)
  else if (foundHeroes.value[0]) {
    side.value = 'heroes'
    showHero(foundHeroes.value[0])
  }
}

function clearSearch(event: KeyboardEvent) {
  if (!isComposing(event)) query.value = ''
}

// A hero shown would hide what a filter or a search changes.
const hideHero = () => (shownHero.value = null)
watch([factionFilter, classFilter], hideHero)
watch(searched, (now) => now && hideHero())

const { inspect } = useInspect()
function readSkills(hero: CharacterType) {
  const target = heroInspectTarget(hero, usablePicks(hero.tags, tagPicksOf(picks.value)))
  if (target) void inspect(target)
}

// A mechanic link (`?tag=debuff&mods=global` or `?energy=500`, e.g. a guide
// index tile) picks that mechanic, and a phone opens on its heroes. A hero link
// (`?hero=nara`, from the hero's skills) shows that hero with nothing picked. A
// link that names both is a mechanic link, and one that names neither has nothing
// picked. First applied after mount: the baked page has nothing picked, and the
// first client render has to match it.
const route = useRoute()
const applyLink = () => {
  const { tag, mods, energy, hero: slug } = route.query
  const named = tag !== undefined || mods !== undefined || energy !== undefined
  const pick = fromMechanicQuery(named ? route.query : { tag: route.hash.slice(1) }, vocabulary)
  const hero = named ? undefined : heroes.find(({ name }) => name === slug)
  if (pick) open(pick)
  else clear()
  shownHero.value = hero ?? null
  side.value = pick || hero ? 'heroes' : 'mechanics'
  if (side.value === 'mechanics') return
  // The page the link was on may have been scrolled down.
  window.scrollTo({ top: 0 })
}
onMounted(applyLink)
// A press on the link the page was opened by changes nothing in the address, yet
// the page may show something else by then. A change of language, which is in the
// address too, keeps what is picked.
onScopeDispose(
  useRouter().afterEach(
    (to, from) => to.path === from.path && to.query.lang === from.query.lang && applyLink(),
  ),
)
</script>

<template>
  <main>
    <article class="page-panel guide-panel">
      <div class="content">
        <h1>{{ label('mechanics') }}</h1>
        <PageControls dark>
          <div class="toolbar wide-controls">
            <PageControlsItem place="top" grow>
              <label class="search">
                <IconSearch :size="16" />
                <input
                  v-model="query"
                  type="text"
                  autocomplete="off"
                  :placeholder="label('mechanics-find')"
                  @keydown.enter="takeFirst"
                  @keydown.escape="clearSearch"
                />
                <button
                  v-if="query"
                  type="button"
                  class="search-clear"
                  :aria-label="label('clear')"
                  @click="query = ''"
                >
                  <IconClose :size="10" />
                </button>
              </label>
            </PageControlsItem>
            <PageControlsItem place="filters">
              <FilterIcons
                v-model="factionFilter"
                icon-prefix="faction"
                :options="factionOptions"
                active-border-color="var(--color-accent)"
              />
              <FilterIcons
                v-model="classFilter"
                icon-prefix="class"
                :options="classOptions"
                active-border-color="var(--color-accent)"
              />
            </PageControlsItem>
          </div>

          <p v-if="nothingFound" class="none reading-meta" role="status">
            {{ interpolate(label('mechanics-no-match'), { query: searched }) }}
          </p>

          <div class="halves">
            <div
              v-show="!phone || side === 'mechanics'"
              ref="listEl"
              class="half"
              :style="{ '--half-height': `${heights.list}px` }"
            >
              <GuideMechanicsList
                :sides
                :plain-pick
                :counts
                :picked
                :lit="litMechanics"
                :found="listed"
                :lang
                @toggle="pickFromList"
                @point="pointedKey = $event"
              />
            </div>
            <section
              v-show="!phone || side === 'heroes'"
              ref="heroesEl"
              class="half"
              :style="{ '--half-height': `${heights.heroes}px` }"
              tabindex="-1"
              :aria-label="label('heroes')"
            >
              <GuideMechanicsHero
                v-if="shownHero"
                :hero="shownHero"
                :vocabulary
                :has-picks="picks.length > 0"
                :lang
                @add="pickFromHero"
                @back="showHero(null)"
                @read="readSkills(shownHero)"
              />
              <template v-else>
                <div v-if="picks.length > 0" class="picks">
                  <GuideMechanicsPick
                    v-for="pick in picks"
                    :key="pickKey(pick)"
                    :pick
                    :heroes="leftByOthers(pickKey(pick))"
                    :pool
                    :vocabulary
                    :lang
                    @toggle-modifier="toggleModifier(pickKey(pick), $event)"
                    @set-energy="setEnergy"
                    @remove="remove(pickKey(pick))"
                    @open="pickGivers"
                  />
                </div>
                <template v-if="showsWall">
                  <div class="wall-head">
                    <h2>
                      {{ label('heroes') }} <span class="count">{{ wall.length }}</span>
                    </h2>
                    <p v-if="!searched">{{ label('mechanics-hint') }}</p>
                  </div>
                  <GuideMechanicsHeroes
                    :heroes="wall"
                    :lit="litHeroes"
                    :lang
                    @show="showHero"
                    @point="pointedHero = $event"
                  />
                </template>
                <GuideMechanicsResults
                  v-else
                  :picks
                  :heroes="pool"
                  :lang
                  @show="showHero"
                  @point="pointedHero = $event"
                  @clear="clear"
                />
              </template>
            </section>
          </div>

          <p class="credit reading-meta">
            <a :href="TOTO_SITE_URL" target="_blank" rel="noopener noreferrer">{{
              label('hd-lab-credit')
            }}</a>
          </p>

          <template v-if="phone">
            <PageControlsItem place="bar">
              <ControlButton
                solid
                :variant="side === 'mechanics' ? 'primary' : 'secondary'"
                :pressed="side === 'mechanics'"
                :label="
                  picks.length > 0
                    ? interpolate(label('mechanics-picked'), { n: picks.length })
                    : label('mechanics')
                "
                @click="showSide('mechanics')"
              />
            </PageControlsItem>
            <PageControlsItem place="bar">
              <ControlButton
                solid
                :variant="side === 'heroes' ? 'primary' : 'secondary'"
                :pressed="side === 'heroes'"
                :label="
                  shownHero
                    ? curatedHeroName(shownHero.name, lang)
                    : interpolate(label(picks.length > 0 ? 'mechanics-see' : 'mechanics-heroes'), {
                        n: matching.length,
                      })
                "
                @click="showSide('heroes')"
              />
            </PageControlsItem>
          </template>
        </PageControls>
      </div>
    </article>
  </main>
</template>

<style scoped>
.toolbar,
.content :deep(.phone-controls) {
  --color-text-secondary: rgba(255, 255, 255, 0.6);
  --color-primary: var(--color-accent);
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-sm) var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

.search {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  width: 24rem;
  max-width: 100%;
  height: 2.4rem;
  padding: 0 var(--spacing-md);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-large);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.55);
  cursor: text;
}

.search:focus-within {
  border-color: var(--color-accent);
}

.search input {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: none;
  outline: none;
  background: none;
  color: var(--reading-text);
  font: inherit;
  font-size: max(var(--reading-secondary-size), var(--field-min-font-size));
}

.search-clear {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: inherit;
  cursor: pointer;
}

.none {
  margin: 0 0 var(--spacing-md);
}

.halves {
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(0, 1fr);
  align-items: start;
  gap: var(--spacing-2xl);
}

.half {
  position: sticky;
  top: min(var(--spacing-md), calc(100vh - var(--half-height) - var(--spacing-md)));
  outline: none;
  scroll-margin-top: var(--spacing-md);
}

.credit {
  margin: var(--spacing-xl) 0 0;
}

.picks {
  display: grid;
  gap: 8px;
  margin-bottom: var(--spacing-lg);
}

.wall-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.wall-head h2,
.wall-head p {
  margin: 0;
  padding: 0;
  border: none;
}

.wall-head p {
  font-size: var(--reading-secondary-size);
  color: var(--reading-muted);
}

.count {
  margin-left: 4px;
  font-size: 0.85em;
  font-weight: 400;
  color: var(--reading-muted);
}

@media (max-width: 768px) {
  /* A short side fills the page, so the two buttons under it stay in place. */
  .guide-panel,
  .content {
    display: flex;
    flex: 1;
    flex-direction: column;
  }

  .content {
    --controls-inset: var(--spacing-lg);
    padding: 18px var(--controls-inset) 0;
  }

  .content h1 {
    margin-bottom: 12px;
  }

  .search {
    width: auto;
    height: var(--phone-control-height);
    border-radius: 999px;
  }

  .halves {
    display: block;
    flex: 1;
    margin-top: var(--spacing-md);
    padding-bottom: var(--spacing-2xl);
  }

  .half {
    position: static;
  }
}
</style>
