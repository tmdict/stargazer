<script setup lang="ts">
/* The Mechanics guide, two sides that answer each other: every mechanic on the
   left, the heroes on the right with the phantimals and items below them. A
   mechanic picked stands in a band above both and leaves those who have it, and an
   open hero lights their mechanics. On a phone one side shows at a time. */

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

import GuideHead from '@/components/guide/GuideHead.vue'
import GuideMechanicsCard from '@/components/guide/GuideMechanicsCard.vue'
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
import { matchItemNames } from '@/composables/useItemSearch'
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
  type Tagged,
} from '@/lib/mechanics'
import { fromGuideTabQuery, SKILL_GROUPS, type SkillGroup } from '@/lib/skillKinds'
import { tagVocabulary, usablePicks } from '@/lib/tags'
import type { CharacterType } from '@/lib/types/character'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { setupGuideContentMeta } from '@/utils/contentMeta'
import { interpolate } from '@/utils/interpolate'
import { isComposing } from '@/utils/keyboard'
import { entryKey, isItem, type MechanicEntry } from '@/utils/mechanicEntries'
import { mechanicItems, type MechanicItem } from '@/utils/mechanicItems'
import { matchMechanics } from '@/utils/mechanicSearch'
import { loadSkillItems } from '@/utils/skillItems'
import { appLabel } from '@/utils/skillLabels'
import { skillGroupLabel } from '@/utils/skillsMenu'
import { mechanicSides, modifierKind } from '@/utils/tagData'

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

const heroes = gameData.characters.filter((hero) => !hero.placeholder)
const items = mechanicItems()
const vocabulary = tagVocabulary([...heroes, ...items], modifierKind)
const sides = mechanicSides([...heroes, ...items], vocabulary)
const keys = sides.flatMap(({ groups }) => groups.flatMap((group) => group.keys))

const optionsOf = (pick: (c: CharacterType) => string) => [...new Set(heroes.map(pick))]
const factionOptions = optionsOf((c) => c.faction)
const classOptions = optionsOf((c) => c.class)
const {
  factionFilter,
  classFilter,
  passesFilters,
  filteredCharacters: pool,
} = useCharacterFilters(shallowRef(heroes))

const { picks, plainPick, add, toggle, toggleModifier, setEnergy, remove, clear, open, matches } =
  useMechanicPicks(vocabulary)
const picked = computed(() => new Set(picks.value.map(pickKey)))
const itemPool = computed(() => items.filter(passesFilters))

type Tab = 'all' | 'heroes' | SkillGroup
const tabLabel = (key: Tab): string => {
  return key === 'all' || key === 'heroes' ? label(key) : skillGroupLabel(key, lang.value)
}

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
const foundItems = computed(() => matchItemNames(searched.value, itemPool.value))
const foundNamed = computed((): Tagged[] => [...foundHeroes.value, ...foundItems.value])
// A search that finds no mechanic leaves the list whole, so that the mechanics
// of a hero it found can light there.
const listed = computed(() => (foundMechanics.value.size > 0 ? foundMechanics.value : null))
// Names a search finds take over the heroes' side. An item's do only where no
// mechanic is found, as many begin with the word for one (Healwind).
const showsNamed = computed(
  () => foundHeroes.value.length > 0 || (!listed.value && foundItems.value.length > 0),
)
const nothingFound = computed(
  () => !!searched.value && !listed.value && foundNamed.value.length === 0,
)

// What has every pick. With nothing picked it is everything, or while a search names
// a mechanic, what has that or is named itself.
const matching = computed(() => {
  const wanted =
    picks.value.length === 0 && listed.value ? [...listed.value.keys()].map(plainPick) : null
  const fits = (tagged: Tagged): boolean =>
    wanted
      ? wanted.some((pick) => matchesMechanic(tagged, pick)) || foundNamed.value.includes(tagged)
      : matches(tagged)
  return { heroes: pool.value.filter(fits), items: itemPool.value.filter(fits) }
})
// What has any pick.
const partial = computed(() => {
  if (picks.value.length === 0) return matching.value
  const fits = (tagged: Tagged): boolean =>
    picks.value.some((pick) => matchesMechanic(tagged, pick))
  return { heroes: pool.value.filter(fits), items: itemPool.value.filter(fits) }
})

// A kind with nothing to show has no tab, and an open one that loses its last
// item gives way to the tab with everything.
const tabs = computed(() => {
  const { heroes, items } = matching.value
  const shelves = SKILL_GROUPS.map((key) => ({
    key,
    count: items.filter(({ shelf }) => shelf === key).length,
  })).filter(({ key }) => partial.value.items.some(({ shelf }) => shelf === key))
  const all: { key: Tab; count: number }[] = [
    { key: 'all', count: heroes.length + items.length },
    ...(partial.value.heroes.length > 0 ? [{ key: 'heroes' as const, count: heroes.length }] : []),
    ...shelves,
  ]
  return all.map((tab) => ({ ...tab, label: tabLabel(tab.key) }))
})
const wantedTab = ref<Tab>('all')
const tab = computed<Tab>({
  get: () => (tabs.value.some(({ key }) => key === wantedTab.value) ? wantedTab.value : 'all'),
  set: (key) => (wantedTab.value = key),
})

// The heroes and items of the open tab, whatever is picked: the numbers on both
// sides count in them, so that each says what a click on it brings up.
const inTab = computed((): Tagged[] => [
  ...(tab.value === 'all' || tab.value === 'heroes' ? pool.value : []),
  ...itemPool.value.filter(({ shelf }) => tab.value === 'all' || tab.value === shelf),
])
const counts = computed(() => {
  const left = inTab.value.filter(matches)
  return new Map(
    keys.map((key) => {
      const pick = plainPick(key)
      return [key, left.filter((tagged) => matchesMechanic(tagged, pick)).length]
    }),
  )
})

// What a pick's own chips count in.
const leftByOthers = (key: string): Tagged[] =>
  inTab.value.filter((tagged) =>
    picks.value.every((pick) => pickKey(pick) === key || matchesMechanic(tagged, pick)),
  )

// The hero or item whose card is open.
const opened = shallowRef<MechanicEntry | null>(null)
// The one a link named, which stands first so that the card is in view.
const linked = shallowRef<MechanicEntry | null>(null)
const linkedFirst = <T extends MechanicEntry>(entries: readonly T[]): readonly T[] => {
  const first = entries.find((entry) => entry === linked.value)
  return picks.value.length > 0 || !first
    ? entries
    : [first, ...entries.filter((entry) => entry !== first)]
}
const pointed = shallowRef<Tagged | null>(null)
const pointedKey = ref<string | null>(null)

const shownHeroes = computed(() => {
  if (showsNamed.value) return foundHeroes.value
  if (tab.value !== 'all' && tab.value !== 'heroes') return []
  return linkedFirst(partial.value.heroes)
})

const shownShelves = computed(() => {
  const shown: readonly MechanicItem[] = showsNamed.value ? foundItems.value : partial.value.items
  return SKILL_GROUPS.filter((key) => showsNamed.value || tab.value === 'all' || tab.value === key)
    .map((key) => ({
      key,
      label: tabLabel(key),
      items: linkedFirst(shown.filter(({ shelf }) => shelf === key)),
    }))
    .filter(({ items }) => items.length > 0)
})

const lit = computed(() => {
  if (!pointedKey.value || (picks.value.length > 0 && !showsNamed.value)) return null
  const pick = plainPick(pointedKey.value)
  const shown = [...shownHeroes.value, ...shownShelves.value.flatMap(({ items }) => items)]
  return new Set<Tagged>(shown.filter((tagged) => matchesMechanic(tagged, pick)))
})
const litMechanics = computed(() => {
  const onlyFound = !listed.value && foundNamed.value.length === 1 ? foundNamed.value[0] : null
  const tagged = pointed.value ?? opened.value ?? onlyFound
  return tagged ? new Set(keys.filter((key) => matchesMechanic(tagged, plainPick(key)))) : null
})

const phone = useNarrowViewport()
const side = ref<'mechanics' | 'results'>('mechanics')
const picksEl = useTemplateRef<HTMLElement>('picksEl')
const listEl = useTemplateRef<HTMLElement>('listEl')
const heroesEl = useTemplateRef<HTMLElement>('heroesEl')

// The side that ends first stays in view while the other scrolls on. One taller
// than the window stays by its end, which its own height places.
const heights = ref({ picks: 0, list: 0, heroes: 0 })
useElementResize(
  () => picksEl.value ?? undefined,
  () => (heights.value.picks = picksEl.value?.offsetHeight ?? 0),
)
useElementResize(
  () => listEl.value ?? undefined,
  () => (heights.value.list = listEl.value?.offsetHeight ?? 0),
)
useElementResize(
  () => heroesEl.value ?? undefined,
  () => (heights.value.heroes = heroesEl.value?.offsetHeight ?? 0),
)

const cardEl = () => heroesEl.value?.querySelector('.card')
const entryEl = (entry: MechanicEntry) =>
  heroesEl.value?.querySelector<HTMLElement>(`[data-entry="${entryKey(entry)}"]`)
const rowEl = (key: string) => listEl.value?.querySelector(`[data-mechanic="${key}"]`)

// Where the heroes' side stands from the opening of a card on: how far down its
// column, and the highest it stays on the screen.
const stand = shallowRef<{ drop: number; top: number } | null>(null)

// Moves the heroes up the screen by this much, or down when it is negative: their
// side as far as its column has room, and the page for the rest. A side that stays
// in view does not move with the page. Zero stands the side where it is.
async function moveHeroes(by: number) {
  const el = heroesEl.value
  if (!el?.parentElement || phone.value) return window.scrollBy(0, by)
  const { top } = el.getBoundingClientRect()
  const drop = top - el.parentElement.getBoundingClientRect().top
  const edge = parseFloat(getComputedStyle(el).scrollMarginTop)
  const own = Math.min(Math.max(by, Math.min(0, top - edge)), drop)
  stand.value = { drop: drop - own, top: top - Math.max(by, 0) }
  await nextTick()
  // A side at the window's top edge goes no lower, and scrolling would move the list
  // alone.
  if (by > own || drop - own < 1) window.scrollBy(0, by - own)
}

// The page grows and shrinks above what is being read, so what `held` finds is kept
// where it is on the screen. It may be another element after the change.
async function holding(held: () => Element | null | undefined, apply: () => void) {
  const top = held()?.getBoundingClientRect().top
  apply()
  await nextTick()
  // Where a side stays in view follows from its height and that of the picks.
  heights.value.picks = picksEl.value?.offsetHeight ?? 0
  heights.value.heroes = heroesEl.value?.offsetHeight ?? 0
  await nextTick()
  const el = held()
  if (top === undefined || !el) return
  const moved = el.getBoundingClientRect().top - top
  if (heroesEl.value?.contains(el)) await moveHeroes(moved)
  else window.scrollBy(0, moved)
}

// An item's card names its skills, which come with its text. Without it the card
// shows the mechanics alone.
const loadCardText = (entry: MechanicEntry): void => {
  if (isItem(entry)) loadSkillItems(entry.kind, lang.value).catch(() => {})
}
watch(lang, () => opened.value && loadCardText(opened.value))

async function showCard(entry: MechanicEntry) {
  loadCardText(entry)
  await moveHeroes(0)
  await holding(
    () => entryEl(entry),
    () => (opened.value = entry),
  )
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  cardEl()?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' })
}

// The focus goes back to what the card was opened from.
function closeCard(entry: MechanicEntry) {
  entryEl(entry)?.querySelector<HTMLElement>('[role="button"]')?.focus({ preventScroll: true })
  void holding(
    () => entryEl(entry),
    () => (opened.value = null),
  )
}

const pressEntry = (entry: MechanicEntry) =>
  entry === opened.value ? closeCard(entry) : void showCard(entry)

// The heroes' side comes back into view beside the list.
async function pickFromList(key: string) {
  await holding(
    () => rowEl(key),
    () => {
      toggle(key)
      query.value = ''
      stand.value = null
    },
  )
  // The picks may have grown over the row.
  rowEl(key)?.scrollIntoView({ block: 'nearest' })
  if (opened.value) await moveHeroes(0)
}

// The card moves with its hero to another group, as a new element, so the chip
// pressed is found again by its place in it. A press that closes the card leaves
// the focus with the heroes. A search can open a card on an item's tab, which would
// close it once the search is over.
const tabOf = (entry: MechanicEntry): Tab => (isItem(entry) ? entry.shelf : 'heroes')
async function pressInCard(key: string, lit: boolean) {
  const buttons = () => [...(cardEl()?.querySelectorAll('button') ?? [])]
  const at = buttons().indexOf(document.activeElement as HTMLButtonElement)
  await holding(cardEl, () => {
    if (lit) remove(key)
    else add(key)
    query.value = ''
    if (tab.value !== 'all' && opened.value) tab.value = tabOf(opened.value)
  })
  if (at >= 0) (buttons()[at] ?? heroesEl.value)?.focus({ preventScroll: true })
}

// The button pressed leaves the page with what it takes off, so the focus moves to
// the heroes.
function takeOff(change: () => void) {
  heroesEl.value?.focus({ preventScroll: true })
  void holding(() => listEl.value, change)
}

// From a synergy to the heroes who bring what it is about. The chip pressed leaves
// the page with its pick, so the focus goes to the heroes.
async function pickGivers(pick: MechanicPick) {
  open(pick)
  tab.value = 'heroes'
  await nextTick()
  const el = heroesEl.value
  if (!el) return
  el.focus({ preventScroll: true })
  if (el.getBoundingClientRect().top < parseFloat(getComputedStyle(el).scrollMarginTop))
    el.scrollIntoView({ block: 'start' })
}

function showSide(next: 'mechanics' | 'results') {
  side.value = next
  window.scrollTo({ top: 0 })
}

// Enter takes the first thing a search shows. The page stays where it is for a
// mechanic, since the focus stays in the search field.
async function takeFirst(event: KeyboardEvent) {
  if (isComposing(event)) return
  const [key] = foundMechanics.value.keys()
  const [hero] = foundHeroes.value
  const [item] = foundItems.value
  if (key) {
    toggle(key)
    query.value = ''
  } else if (hero || item) {
    side.value = 'results'
    await nextTick()
    void showCard((hero ?? item)!)
  }
}

function clearSearch(event: KeyboardEvent) {
  if (!isComposing(event)) query.value = ''
}

// What the phone's button leads to.
const resultCount = computed(() =>
  showsNamed.value
    ? foundNamed.value.length
    : tabs.value.find(({ key }) => key === tab.value)!.count,
)

// A card goes with its hero or item.
watch([shownHeroes, shownShelves], ([heroes, shelves]) => {
  const shown: MechanicEntry[] = [...heroes, ...shelves.flatMap(({ items }) => items)]
  if (opened.value && !shown.includes(opened.value)) opened.value = null
})

// What leaves the page from under the mouse gives no pointerleave.
watch([picks, shownHeroes, shownShelves], () => (pointed.value = null))

// A click on an empty part clears what is picked there, as in the hero pickers'
// filters. The path is the one the click began with: a row's own handler can take
// what was clicked off the page. The rows count as a block, so that a press let go
// on the row beside it clears nothing.
const isEmptyPart = (event: MouseEvent) =>
  !event
    .composedPath()
    .some((el) => el instanceof Element && el.matches('button, label, nav, .rows'))

function clearFilters(event: MouseEvent) {
  if (!isEmptyPart(event)) return
  factionFilter.value = ''
  classFilter.value = ''
}

function clearPicks(event: MouseEvent) {
  if (picks.value.length === 0 || !isEmptyPart(event)) return
  void holding(() => listEl.value, clear)
}

// The picks a hero's skills open on, from the card and from a hold on the portrait.
const chipsFor = (entry: MechanicEntry) => usablePicks(entry.tags, tagPicksOf(picks.value))
const { inspect } = useInspect()
function readSkills(entry: MechanicEntry) {
  const chips = chipsFor(entry)
  const target = isItem(entry) ? { ...entry.popup, chips } : heroInspectTarget(entry, chips)
  if (target) void inspect(target)
}

// A mechanic link (`?tag=debuff&mods=global` or `?energy=500`, e.g. a guide
// index tile) picks that mechanic, and a phone opens on its heroes. With nothing
// picked, a link to a hero or an item (`#nara`, from its skills) opens its card,
// and `?tab=artifacts` a tab. A mechanic outranks the other two, and a card a
// tab. First applied after mount: the baked page has nothing picked, and the
// first client render has to match it.
const route = useRoute()
const applyLink = () => {
  const { tag, mods, energy } = route.query
  const slug = route.hash.slice(1)
  const named = tag !== undefined || mods !== undefined || energy !== undefined
  const pick = fromMechanicQuery(route.query, vocabulary)
  const entry = named
    ? undefined
    : (heroes.find(({ name }) => name === slug) ?? items.find((item) => item.slug === slug))
  const linkedTab = named || entry ? null : fromGuideTabQuery(route.query)
  tab.value = entry && isItem(entry) ? entry.shelf : (linkedTab ?? 'all')
  if (entry) loadCardText(entry)
  if (pick) open(pick)
  else clear()
  // What the page was narrowed to would hide some of what the link is for.
  if (pick || entry || linkedTab) factionFilter.value = classFilter.value = query.value = ''
  opened.value = linked.value = entry ?? null
  side.value = pick || entry || linkedTab ? 'results' : 'mechanics'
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
  <main class="tool-page">
    <GuideHead :title="label('mechanics')" />
    <article class="page-panel guide-panel">
      <div
        class="content"
        :style="{ '--picks-height': `${picks.length > 0 ? heights.picks : 0}px` }"
      >
        <PageControls dark>
          <div
            class="toolbar wide-controls"
            :class="{ resettable: factionFilter || classFilter }"
            @click="clearFilters"
          >
            <PageControlsItem place="top" grow>
              <label class="search">
                <IconSearch :size="16" />
                <input
                  v-model="query"
                  type="text"
                  autocomplete="off"
                  :placeholder="label('search-placeholder')"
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
            {{ interpolate(label('search-no-matches'), { query: searched }) }}
          </p>

          <div
            v-if="picks.length > 0"
            v-show="!phone || side === 'results'"
            ref="picksEl"
            class="picked"
          >
            <div class="picks">
              <GuideMechanicsPick
                v-for="pick in picks"
                :key="pickKey(pick)"
                :pick
                :left="leftByOthers(pickKey(pick))"
                :heroes="pool"
                :vocabulary
                :lang
                @toggle-modifier="toggleModifier(pickKey(pick), $event)"
                @set-energy="setEnergy"
                @remove="takeOff(() => remove(pickKey(pick)))"
                @open="pickGivers"
              />
            </div>
            <button type="button" class="link-button clear" @click="takeOff(clear)">
              {{ label('clear') }}
            </button>
          </div>

          <div class="halves">
            <div
              v-show="!phone || side === 'mechanics'"
              ref="listEl"
              class="half"
              :class="{ resettable: picks.length > 0 }"
              :style="{ '--half-height': `${heights.list}px` }"
              @click="clearPicks"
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
            <div
              v-show="!phone || side === 'results'"
              :class="{ standing: stand }"
              :style="{ '--drop': `${stand?.drop}px`, '--stand-top': `${stand?.top}px` }"
            >
              <section
                ref="heroesEl"
                class="half"
                :style="{ '--half-height': `${heights.heroes}px` }"
                tabindex="-1"
                :aria-label="label('results')"
              >
                <GuideMechanicsResults
                  v-model:tab="tab"
                  :picks="showsNamed ? [] : picks"
                  :tabs="showsNamed ? [] : tabs"
                  :heroes="shownHeroes"
                  :shelves="shownShelves"
                  :lit
                  :chips-for
                  :open="opened"
                  :lang
                  @show="pressEntry"
                  @read="readSkills"
                  @point="pointed = $event"
                >
                  <GuideMechanicsCard
                    v-if="opened"
                    :entry="opened"
                    :vocabulary
                    :picks
                    :lang
                    @press="pressInCard"
                    @close="closeCard(opened)"
                    @read="readSkills(opened)"
                  />
                </GuideMechanicsResults>
              </section>
            </div>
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
                :label="label('mechanics')"
                @click="showSide('mechanics')"
              >
                <span v-if="picks.length > 0" class="count">{{ picks.length }}</span>
              </ControlButton>
            </PageControlsItem>
            <PageControlsItem place="bar">
              <ControlButton
                solid
                :variant="side === 'results' ? 'primary' : 'secondary'"
                :pressed="side === 'results'"
                :label="label('results')"
                @click="showSide('results')"
              >
                <span class="count">{{ resultCount }}</span>
              </ControlButton>
            </PageControlsItem>
          </template>
        </PageControls>
      </div>
    </article>
  </main>
</template>

<style scoped>
.content {
  --controls-inset: 32px;
  /* The most of the window that the picks cover once the page is scrolled. */
  --picks-most: 40vh;
}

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

/* Only for a mouse: a phone would flash the whole area on every tap in it. */
@media (hover: hover) {
  .resettable {
    cursor: pointer;
  }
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
  gap: var(--spacing-2xl);
}

.half {
  --under-picks: calc(min(var(--picks-height), var(--picks-most)) + var(--spacing-md));
  --stays-at: min(var(--under-picks), calc(100vh - var(--half-height) - var(--spacing-md)));
  align-self: start;
  position: sticky;
  top: var(--stays-at);
  outline: none;
  scroll-margin-top: var(--under-picks);
}

/* What the keyboard or a script brings into view stops short of the picks. */
.half :deep(:is(button, [role='button'])) {
  scroll-margin-top: var(--under-picks);
}

/* It stays in view when the page is scrolled either way. */
.standing::before {
  display: block;
  height: var(--drop);
  content: '';
}

.standing .half {
  top: min(var(--stays-at), var(--stand-top));
  bottom: calc(100vh - var(--half-height) - var(--spacing-md));
}

.credit {
  margin: var(--spacing-xl) 0 0;
}

/* In view while the page scrolls. Picks taller than the most they may cover stay
   by their end, where the latest one is. */
.picked {
  position: sticky;
  z-index: 5;
  top: min(0px, calc(var(--picks-most) - var(--picks-height)));
  display: flex;
  align-items: baseline;
  gap: var(--spacing-lg);
  margin: 0 calc(-1 * var(--controls-inset)) var(--spacing-lg);
  padding: 12px var(--controls-inset);
  border-block: 1px solid rgba(255, 255, 255, 0.14);
  background: var(--dark-content-raised);
}

/* The pills' column is as wide as the longest one, up to where a name wraps, and
   the meanings' leaves room for the modifiers beside them. */
.picks {
  display: grid;
  flex: 1;
  grid-template-columns: fit-content(240px) fit-content(42%) minmax(0, 1fr);
  gap: 10px 14px;
  min-width: 0;
}

.clear {
  flex: none;
  font-size: var(--reading-secondary-size);
}

@container (max-width: 960px) {
  .picks {
    grid-template-columns: fit-content(184px) minmax(0, 1fr);
    row-gap: 14px;
  }
}

.count {
  margin-left: 4px;
  font-size: 0.85em;
  font-weight: 400;
  opacity: 0.85;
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
    --picks-most: 0px;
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

  .picked {
    position: static;
    margin-block: var(--spacing-md) 0;
  }

  .clear {
    min-height: 40px;
  }

  .picks {
    grid-template-columns: minmax(0, 1fr);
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

  .standing::before {
    display: none;
  }
}
</style>
