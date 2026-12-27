<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import SearchFilterRow from './SearchFilterRow.vue'
import IconBook from '@/components/ui/IconBook.vue'
import IconPage from '@/components/ui/IconPage.vue'
import IconSearch from '@/components/ui/IconSearch.vue'
import {
  pageSections,
  useGuideSearch,
  type PageMatch,
  type TermMatch,
} from '@/composables/useGuideSearch'
import {
  firstLevels,
  useItemSearch,
  type ItemHit,
  type ItemResult,
} from '@/composables/useItemSearch'
import { useNarrowViewport } from '@/composables/useNarrowViewport'
import { useOverlay } from '@/composables/useOverlay'
import { useRecentHeroes } from '@/composables/useRecentHeroes'
import { useScrollLock } from '@/composables/useScrollLock'
import { useSearchOverlay } from '@/composables/useSearchOverlay'
import {
  deepSearchMinLength,
  useSkillSearch,
  type SearchHit,
  type SearchResult,
} from '@/composables/useSkillSearch'
import { useVisualViewport } from '@/composables/useVisualViewport'
import { getCharmForHero } from '@/lib/dataLoader'
import { GLOSSARY_GROUP_LABEL } from '@/lib/glossary'
import {
  isDuelKind,
  SKILL_GROUPS,
  skillGroupOf,
  skillKindPath,
  type SkillGroup,
} from '@/lib/skillKinds'
import { skillPath } from '@/lib/skillPath'
import { isSkillLocale, SKILL_LOCALES, type SkillLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { SPLIT_MIN_WIDTH } from '@/utils/breakpoints'
import { loadCharacterImages } from '@/utils/imageLoader'
import { focusedElement, isComposing, isTextField } from '@/utils/keyboard'
import {
  DENSE_SCRIPT_RE,
  renderRichText,
  type RichPiece,
  type Snippet,
} from '@/utils/searchHighlight'
import { hasItemText } from '@/utils/skillItems'
import { appLabel, curatedHeroName, slotLabel } from '@/utils/skillLabels'
import {
  getSkillCharms,
  getSkillFile,
  getSkillLocaleDict,
  hasSkillLocale,
} from '@/utils/skillLocale'
import { skillGroupLabel, skillKindLabel } from '@/utils/skillsMenu'

// The pane's skill-text tokens are styled by content.css's unscoped rules.
import '@/styles/content.css'

const { isOpen, query, selectMode, selectHandler, open, close } = useSearchOverlay()
const i18n = useI18nStore()
const route = useRoute()
const router = useRouter()
const { recentHeroes } = useRecentHeroes()

// Teleport only after mount: the pre-render and the first client render both
// draw nothing.
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})

// The detail pane rides the site's two-column stack point; the row model
// changes with it (one row per hero instead of per hit), so this must be
// reactive state, not just CSS.
const isWide = ref(false)
let wideMq: MediaQueryList | null = null
const onWideChange = (e: MediaQueryListEvent) => (isWide.value = e.matches)
onMounted(() => {
  wideMq = window.matchMedia(`(min-width: ${SPLIT_MIN_WIDTH}px)`)
  isWide.value = wideMq.matches
  wideMq.addEventListener('change', onWideChange)
})
onUnmounted(() => wideMq?.removeEventListener('change', onWideChange))

const compact = useNarrowViewport()

const debounced = ref('')
let debounceTimer: ReturnType<typeof setTimeout> | null = null
watch(query, (q) => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => (debounced.value = q), 150)
})
onUnmounted(() => {
  if (debounceTimer) clearTimeout(debounceTimer)
})

const appLang = computed(() => i18n.currentLocale)
// Reading language: the URL prefix on pages of skill text, else the pref.
const textLang = computed<SkillLocale>(() => {
  const p = route.params.textLocale
  return typeof p === 'string' && isSkillLocale(p) ? p : i18n.effectiveSkillLocale
})

const results = useSkillSearch(debounced, appLang, textLang)
const guide = useGuideSearch(debounced, appLang, textLang)
// Select mode hands a hero to the opener, so its list holds heroes alone.
const items = useItemSearch(
  debounced,
  appLang,
  textLang,
  computed(() => !selectMode.value),
)

const trimmedQuery = computed(() => debounced.value.trim())
const queryActive = computed(() => trimmedQuery.value.length > 0)

// Below the deep-search threshold only names match; say so instead of
// looking mysteriously thin.
const shortQuery = computed(
  () => queryActive.value && trimmedQuery.value.length < deepSearchMinLength(trimmedQuery.value),
)

function heroName(slug: string): string {
  return curatedHeroName(slug, appLang.value)
}

// ---------- rows ----------

// A row of the list: a hero, a phantimal or an item, a Glossary term or a page.
// A hero has a row for each hit, the first carrying the portrait and the rest
// indented under it, or a single row where the pane carries the hits.
interface OverlayRow {
  key: string
  href: string
  /** The hero a row names; select mode hands it to the opener. */
  slug?: string
  /** Language of the hit's text, for the snippet's lang attribute. */
  lang?: SkillLocale
  /** A hero's portrait leads the row; `alt` names the hero. */
  portrait?: boolean
  alt?: string
  hit?: SearchHit
  /** The hit's line as the row sets it. */
  snippet?: Snippet
  chip?: string
  title?: string
  /** A second line under the title, where no pane explains the row. */
  sub?: string
  item?: ItemResult
  term?: TermMatch
  page?: PageMatch
}

interface OverlayGroup {
  key: string
  heading: string
  count?: number
  /** Portraits side by side instead of a row each. */
  strip?: boolean
  rows: OverlayRow[]
  /** The first row's place in the whole list. */
  start: number
}

// Charm hits have no slot; the charm block stands in as their anchor and chip.
const hitAnchor = (hit: SearchHit) =>
  hit.slot ? `#${hit.slot}` : hit.loc === 'charm' ? '#charm' : ''

const hitChip = (hit: SearchHit) =>
  hit.slot
    ? slotLabel(hit.slot, appLang.value)
    : hit.loc === 'charm'
      ? appLabel('charm', appLang.value)
      : ''

const hitRows = (heroes: SearchResult[]): OverlayRow[] =>
  heroes.flatMap((r) =>
    r.hits.map((hit, i) => ({
      key: `${r.slug}:${hit.slot ?? hit.loc}:${i}`,
      slug: r.slug,
      href: skillPath(hit.locale, r.slug) + hitAnchor(hit),
      lang: hit.locale,
      portrait: i === 0,
      alt: heroName(r.slug),
      hit,
      snippet: rowSnippet(hit.snippet),
      chip: hitChip(hit),
    })),
  )

// Wide mode collapses the list to one portrait + name row per hero; the pane
// carries the hit text, so nothing is hidden.
const heroRows = (heroes: SearchResult[]): OverlayRow[] =>
  heroes.flatMap((r) => {
    const hit = r.hits[0]
    if (!hit) return []
    const name = heroName(r.slug)
    return [
      {
        key: `hero:${r.slug}`,
        slug: r.slug,
        href: skillPath(hit.locale, r.slug) + hitAnchor(hit),
        lang: hit.locale,
        portrait: true,
        alt: name,
        title: name,
      },
    ]
  })

const recentRows = computed<OverlayRow[]>(() =>
  recentHeroes.value
    .filter((slug) => hasSkillLocale(slug))
    .map((slug) => ({
      key: `recent:${slug}`,
      slug,
      href: skillPath(textLang.value, slug),
      portrait: true,
      alt: heroName(slug),
    })),
)

type Filter = 'all' | 'heroes' | SkillGroup | 'guide'

const itemHref = ({ item }: ItemResult, locale: SkillLocale): string =>
  `${skillKindPath(locale, item.kind)}#${item.slug}`

// Honor Duel's kinds share a group, so a row there names its kind, and among the
// best matches a row names the group.
const itemRow = (result: ItemResult, pane: boolean): OverlayRow => {
  const { item, name, hits, locale } = result
  const title = item.name(appLang.value)
  const hit = hits[0]
  // A name found in another language is not the one the row shows.
  const matched = name && !title.includes(name.match) ? name : (hit?.snippet ?? null)
  const duel = isDuelKind(item.kind)
  return {
    key: `item:${item.kind}:${item.slug}`,
    href: itemHref(result, locale),
    lang: matched === name ? locale : hit?.locale,
    item: result,
    title,
    ...(!pane && {
      snippet: matched ? rowSnippet(matched) : undefined,
      chip:
        name && duel
          ? i18n.t('app.honor-duel')
          : name || duel
            ? skillKindLabel(item.kind, appLang.value)
            : undefined,
    }),
  }
}

const termRow = (match: TermMatch, sub: boolean): OverlayRow => ({
  key: `term:${match.term.key}`,
  href: match.href,
  title: match.term.name,
  sub: sub ? (match.term.description ?? undefined) : undefined,
  term: match,
})

const pageRow = (match: PageMatch, sub: boolean): OverlayRow => ({
  key: `page:${match.entry.key}`,
  href: match.entry.to,
  title: match.entry.label,
  sub: sub ? match.entry.blurb : undefined,
  page: match,
})

// A name hit is a hero's first, so it tells the heroes found by name from
// those found in their skill text.
const named = computed(() => (results.value ?? []).filter((r) => r.hits[0]?.loc === 'name'))
const byText = computed(() => (results.value ?? []).filter((r) => r.hits[0]?.loc !== 'name'))
const terms = computed(() => (selectMode.value ? [] : guide.value.terms))
const pages = computed(() => (selectMode.value ? [] : guide.value.pages))

// ---------- the filter row ----------

const filters = computed(() => {
  const ofItems = (group: SkillGroup) =>
    items.value.filter(({ item }) => skillGroupOf(item.kind) === group).length
  const groups: { key: Filter; label: string; count: number }[] = [
    { key: 'heroes', label: i18n.t('app.heroes'), count: results.value?.length ?? 0 },
    ...SKILL_GROUPS.map((key) => ({
      key,
      label: skillGroupLabel(key, appLang.value),
      count: ofItems(key),
    })),
    { key: 'guide', label: i18n.t('app.guide'), count: terms.value.length + pages.value.length },
  ]
  const count = groups.reduce((sum, group) => sum + group.count, 0)
  return [
    { key: 'all' as Filter, label: i18n.t('app.all'), count },
    ...groups.filter((group) => group.count > 0),
  ]
})
// One group's results alone leave nothing to choose between.
const filterable = computed(() => queryActive.value && filters.value.length > 2)

// The pick outlasts a query its group has no results for, which then shows
// everything: every word starts as a letter or two, which seldom match much.
const pickedFilter = ref<Filter>('all')
const filter = computed<Filter>({
  get: () =>
    filterable.value && filters.value.some(({ key }) => key === pickedFilter.value)
      ? pickedFilter.value
      : 'all',
  set: (key) => {
    pickedFilter.value = key
    selected.value = 0
    listRef.value?.scrollTo(0, 0)
  },
})
watch(isOpen, () => {
  pickedFilter.value = 'all'
  onFilters.value = false
})
const shows = (key: Filter): boolean => filter.value === 'all' || filter.value === key

const shownCount = computed(() => filters.value.find(({ key }) => key === filter.value)!.count)

const paneVisible = computed(() => isWide.value && queryActive.value && shownCount.value > 0)

// What is typed by name comes first, and a hero before the rest, so that Enter
// on a name half typed still opens the hero. Terms, pages and the few
// phantimals and artifacts sit above the heroes found in their skill text, who
// can run to dozens.
const groups = computed<OverlayGroup[]>(() => {
  const pane = paneVisible.value
  const heroes = (list: SearchResult[]) =>
    shows('heroes') ? (pane ? heroRows : hitRows)(list) : []
  const itemRows = (wanted: (result: ItemResult) => boolean) =>
    items.value
      .filter((result) => shows(skillGroupOf(result.item.kind)) && wanted(result))
      .map((result) => itemRow(result, pane))
  const itemGroup = (key: SkillGroup) => {
    const rows = itemRows(({ item, name }) => !name && skillGroupOf(item.kind) === key)
    return { key, heading: skillGroupLabel(key, appLang.value), count: rows.length, rows }
  }
  const found: Omit<OverlayGroup, 'start'>[] = queryActive.value
    ? [
        {
          key: 'named',
          heading: i18n.t(shortQuery.value ? 'app.search-names' : 'app.search-best-matches'),
          rows: [...heroes(named.value), ...itemRows(({ name }) => !!name)],
        },
        {
          key: 'glossary',
          heading: i18n.t('app.glossary'),
          rows: shows('guide') ? terms.value.map((match) => termRow(match, !pane)) : [],
        },
        {
          key: 'guide',
          heading: i18n.t('app.guide'),
          rows: shows('guide') ? pages.value.map((match) => pageRow(match, !pane)) : [],
        },
        ...SKILL_GROUPS.filter((key) => key !== 'honor-duel').map(itemGroup),
        {
          key: 'heroes',
          heading: i18n.t('app.heroes'),
          count: byText.value.length,
          rows: heroes(byText.value),
        },
        itemGroup('honor-duel'),
      ]
    : [
        {
          key: 'recent',
          heading: i18n.t('app.search-recent'),
          strip: true,
          rows: recentRows.value,
        },
        ...(selectMode.value ? [] : pageSections(appLang.value, textLang.value)).map(
          ({ key, label, pages }) => ({
            key,
            heading: label,
            rows: pages.map((page) => pageRow(page, false)),
          }),
        ),
      ]
  let start = 0
  return found
    .filter((group) => group.rows.length > 0)
    .map((group) => {
      const placed = { ...group, start }
      start += group.rows.length
      return placed
    })
})

const rows = computed(() => groups.value.flatMap((group) => group.rows))

// A hit's line for a row, its spaces kept where the line is cut into parts.
// On a phone the lead-in is cut short, so that the match stays in view beside
// the skill's name.
function rowSnippet({ pre, match, post }: Snippet): Snippet {
  const room = compact.value ? (DENSE_SCRIPT_RE.test(pre) ? 8 : 12) : Infinity
  const lead = pre.length > room + 1 ? `…${pre.slice(-room).trimStart()}` : pre
  const keep = (text: string) => text.replace(/\s+/g, ' ').replace(/^ | $/g, '\u00a0')
  return { pre: keep(lead), match, post: keep(post) }
}

const selected = ref(0)
// Whether the field's keys are on the filter row instead of the list.
const onFilters = ref(false)
const paneHitIndex = ref(0)
const listRef = ref<HTMLElement | null>(null)
const selectedRow = computed(() => rows.value[selected.value] ?? null)

// Reset on a new query. When rows shift underneath (locale chunks streaming
// in re-run the open query), a row the reader moved to keeps the highlight
// wherever it lands, and the top row stays the default.
watch(debounced, () => {
  selected.value = 0
  onFilters.value = false
})
watch(rows, (now, before) => {
  const key = selected.value > 0 ? before[selected.value]?.key : undefined
  const at = key ? now.findIndex((row) => row.key === key) : -1
  if (at >= 0) selected.value = at
  else if (selected.value >= now.length) selected.value = 0
})
watch(selected, () => {
  paneHitIndex.value = 0
})

// ---------- detail pane (≥1220px) ----------

interface PaneHit {
  key: string
  href: string
  /** Language of this hit's title and body text. */
  lang: SkillLocale
  /** Highlighted title when the match is itself a name (hero or skill name);
   * description hits are titled by typeLine. */
  title: Snippet | null
  /** Chrome-language slot + level heading, e.g. "Ultimate · LV 2". */
  typeLine: string
  /** Matched text in full, token-styled; d[0] as context for skill-name hits. */
  body: RichPiece[] | null
}

const paneHero = computed(() => {
  const slug = paneVisible.value ? selectedRow.value?.slug : undefined
  return (slug && results.value?.find((r) => r.slug === slug)) || null
})

// What the pane says of anything but a hero: its name, where it is filed, and
// for a term or a page the words its own page sets under the name. An item's
// texts follow it as hits.
const paneCard = computed(() => {
  const row = paneVisible.value ? selectedRow.value : null
  if (row?.item) {
    const { kind } = row.item.item
    const label = skillKindLabel(kind, appLang.value)
    return {
      href: row.href,
      title: row.title ?? '',
      filed: isDuelKind(kind) ? `${i18n.t('app.honor-duel')} · ${label}` : label,
      lines: [],
    }
  }
  if (row?.term) {
    const { term, group } = row.term
    return {
      href: row.href,
      title: term.name,
      filed: `${i18n.t('app.glossary')} · ${appLabel(GLOSSARY_GROUP_LABEL[group], appLang.value)}`,
      lines: [term.description, term.note].filter((line): line is string => !!line),
    }
  }
  if (row?.page) {
    const { entry, filed } = row.page
    return {
      href: row.href,
      title: entry.label,
      filed,
      lines: entry.blurb ? [entry.blurb] : [],
    }
  }
  return null
})

// An item found by its name alone shows its skills as they start. One found by
// name opens in that name's language, from its row and from its texts alike.
const itemPaneHits = (result: ItemResult): PaneHit[] => {
  const hits: (Omit<ItemHit, 'snippet'> & { snippet?: Snippet })[] =
    result.hits.length > 0 ? result.hits : firstLevels(result.item, result.locale)
  return hits.map((hit, i) => ({
    key: `${result.item.kind}:${result.item.slug}:${i}`,
    href: itemHref(result, result.name ? result.locale : hit.locale),
    lang: hit.locale,
    title: (hit.inHeading && hit.snippet) || null,
    typeLine: [hit.heading, hit.level && `LV ${hit.level}`].filter(Boolean).join(' · '),
    body: renderRichText(hit.text, trimmedQuery.value),
  }))
}

const paneHits = computed<PaneHit[]>(() => {
  const item = paneVisible.value ? selectedRow.value?.item : undefined
  if (item) return itemPaneHits(item)
  const hero = paneHero.value
  if (!hero) return []
  const q = trimmedQuery.value
  return hero.hits.map((hit, i) => {
    const slot = hit.slot
    // Per hit, not per hero: slot dedup spans the locale loop, so a hero's
    // hits can come from different languages.
    const slotData = slot ? getSkillFile(hit.locale, hero.slug)?.[slot] : undefined
    let typeLine = ''
    if (slot) {
      const label = slotLabel(slot, appLang.value)
      typeLine =
        hit.tier != null
          ? `${label} · REFINE ${hit.tier}`
          : hit.level
            ? `${label} · LV ${hit.level}`
            : label
    } else if (hit.loc === 'charm') {
      const label = appLabel('charm', appLang.value)
      const tierName = getSkillCharms(hit.locale)?.tiers[(hit.tier ?? 1) - 1]
      typeLine = tierName ? `${label} · ${tierName}` : label
    }
    let bodyText: string | null = null
    if (slotData) {
      if (hit.loc === 'description') {
        bodyText =
          hit.tier != null
            ? (slotData.r?.find((r) => r.t === hit.tier)?.d ?? null)
            : (slotData.d[(hit.level ?? 1) - 1] ?? null)
      } else if (hit.loc === 'skill-name') {
        bodyText = slotData.d[0] ?? null
      }
    } else if (hit.loc === 'charm') {
      const charm = getCharmForHero(hero.slug)
      bodyText = charm
        ? (getSkillCharms(hit.locale)?.charms[charm.id]?.[(hit.tier ?? 1) - 1] ?? null)
        : null
    }
    return {
      key: `${hero.slug}:${slot ?? hit.loc}:${i}`,
      href: skillPath(hit.locale, hero.slug) + hitAnchor(hit),
      lang: hit.locale,
      title: hit.loc === 'description' || hit.loc === 'charm' ? null : hit.snippet,
      typeLine,
      body: bodyText ? renderRichText(bodyText, q) : null,
    }
  })
})

// Read out to a screen reader.
const countsText = computed(() => i18n.t('app.search-count', { n: shownCount.value }))

// The first query streams the missing locale chunks in; surface the progress
// quietly. Failed chunks keep the note up: those languages are not being
// searched until the next query retries them.
const warmLocales = computed(
  () =>
    SKILL_LOCALES.filter(({ code }) =>
      selectMode.value ? getSkillLocaleDict(code) !== null : hasItemText(code),
    ).length,
)
const streaming = computed(() => queryActive.value && warmLocales.value < SKILL_LOCALES.length)
const streamingText = computed(() =>
  i18n.t('app.search-streaming', { n: warmLocales.value, total: SKILL_LOCALES.length }),
)

// ---------- selection + navigation ----------

// A group's first row brings its heading into view with it.
function scrollSelectedIntoView(): void {
  void nextTick(() => {
    const row = listRef.value?.querySelector(`[data-index="${selected.value}"]`)
    const heading = row?.previousElementSibling
    if (heading?.classList.contains('sso-sect')) heading.scrollIntoView({ block: 'nearest' })
    row?.scrollIntoView({ block: 'nearest' })
  })
}

// New-tab always opens the row's page, select mode included; otherwise
// select mode hands the slug to the opener and navigate mode routes. A season
// report is a page of its own, outside the router.
function activate(row: OverlayRow, href: string, newTab: boolean): void {
  const outside = row.page?.entry.outside
  if (newTab) {
    window.open(outside ? href : router.resolve(href).href, '_blank', 'noopener')
    return
  }
  const select = selectHandler.value
  close()
  if (select && row.slug) select(row.slug)
  else if (outside) window.location.assign(href)
  else void router.push(href)
}

function pointAt(index: number): void {
  selected.value = index
  onFilters.value = false
}

function onInputKeydown(e: KeyboardEvent): void {
  if (isComposing(e)) return
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    const n = rows.value.length
    if (n === 0) return
    const up = e.key === 'ArrowUp'
    // The filter row stands above the first row, and up from it goes round to
    // the last.
    if (up && selected.value === 0 && filterable.value && !onFilters.value) {
      onFilters.value = true
      return
    }
    if (up || !onFilters.value) selected.value = (selected.value + (up ? n - 1 : 1)) % n
    onFilters.value = false
    scrollSelectedIntoView()
  } else if (onFilters.value && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    e.preventDefault()
    const keys = filters.value.map(({ key }) => key)
    const at = keys.indexOf(filter.value) + (e.key === 'ArrowRight' ? 1 : -1)
    filter.value = keys[Math.min(Math.max(at, 0), keys.length - 1)]!
  } else if (e.key === 'Tab') {
    // Focus stays on the input (selection is aria-activedescendant-driven and
    // every other control is Escape- or arrow-reachable), so Tab never walks
    // out of the modal; with the pane open it cycles the row's hits instead.
    e.preventDefault()
    if (!onFilters.value) {
      const n = paneHits.value.length
      if (n > 1) paneHitIndex.value = (paneHitIndex.value + (e.shiftKey ? n - 1 : 1)) % n
    }
  } else if (e.key === 'Enter') {
    // Enter can beat the debounce: the rows must be those of what is typed,
    // not of the query before it.
    if (debounced.value !== query.value) {
      if (debounceTimer) clearTimeout(debounceTimer)
      debounced.value = query.value
      selected.value = 0
      onFilters.value = false
    }
    // On the filter row it takes the pick, which is made already.
    if (onFilters.value) {
      e.preventDefault()
      onFilters.value = false
      return
    }
    const row = selectedRow.value
    if (!row) return
    // Closing refocuses the opener mid key press; without this, the Enter
    // keypress lands on the trigger button and clicks it, reopening the overlay.
    e.preventDefault()
    const href = paneHits.value[paneHitIndex.value]?.href ?? row.href
    activate(row, href, e.metaKey || e.ctrlKey)
  }
}

// ---------- open/close plumbing ----------

const inputRef = ref<HTMLInputElement | null>(null)

useScrollLock(isOpen)

// The full-screen panel (768px and under) fits the part of the screen the
// keyboard leaves visible, so every result can scroll above the keyboard.
const visible = useVisualViewport(isOpen)
const visibleBox = computed(() =>
  visible.height.value === null
    ? {}
    : {
        '--sso-visible-height': `${visible.height.value}px`,
        '--sso-visible-top': `${visible.offsetTop.value}px`,
      },
)

const panelRef = ref<HTMLElement | null>(null)
useOverlay({ elementRef: panelRef, isOpen, onClose: close, modal: true })

// Focus stays in the field, which answers Tab and the arrow keys, wherever in
// the panel the mouse is pressed.
const keepFocus = (e: MouseEvent) => {
  if (e.target !== inputRef.value) e.preventDefault()
}

// Navigations the overlay did not cause (back/forward) close it; leaving it
// open would keep a select-mode handler live on a page it no longer belongs
// to. Own navigations already closed via activate().
watch(
  () => route.fullPath,
  () => {
    if (isOpen.value) close()
  },
)

// Focus moves into the input on open (query pre-selected so typing replaces
// it) and returns to whatever opened the overlay on close, without scrolling
// the page to it: the shortcut opens the overlay wherever focus was left.
let opener: HTMLElement | SVGElement | null = null
watch(isOpen, (open) => {
  if (open) {
    opener = focusedElement()
    void nextTick(() => {
      inputRef.value?.focus()
      inputRef.value?.select()
    })
  } else {
    opener?.focus({ preventScroll: true })
    opener = null
  }
})

// Keyboard entry is always the navigate flavor: open() resets any select
// handler a trigger may have installed on a previous open.
const onGlobalKeydown = (e: KeyboardEvent) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (isOpen.value) close()
    else open()
    return
  }
  // Bare `/` only: not while typing elsewhere, and not as part of a browser
  // chord (Ctrl+/ or ⌘+/).
  if (e.key === '/' && !isOpen.value && !e.metaKey && !e.ctrlKey && !e.altKey) {
    if (isTextField(e.target)) return
    e.preventDefault()
    open()
  }
}
onMounted(() => window.addEventListener('keydown', onGlobalKeydown))
onUnmounted(() => window.removeEventListener('keydown', onGlobalKeydown))
</script>

<template>
  <Teleport v-if="mounted" to="body">
    <Transition name="sso">
      <div v-if="isOpen" class="sso-backdrop" :style="visibleBox">
        <div
          ref="panelRef"
          class="sso-panel"
          :class="{ wide: paneVisible }"
          role="dialog"
          aria-modal="true"
          :aria-label="i18n.t('app.search-placeholder')"
          @mousedown="keepFocus"
        >
          <div class="sso-input-row">
            <IconSearch :size="18" class="sso-icon" />
            <input
              ref="inputRef"
              v-model="query"
              type="text"
              class="sso-input"
              role="combobox"
              aria-autocomplete="list"
              :aria-expanded="rows.length > 0"
              :aria-controls="filterable ? 'sso-filters sso-list' : 'sso-list'"
              :aria-activedescendant="
                onFilters
                  ? `sso-filters-${filter}`
                  : rows.length
                    ? `sso-opt-${selected}`
                    : undefined
              "
              :placeholder="i18n.t('app.search-placeholder')"
              maxlength="100"
              autocomplete="off"
              spellcheck="false"
              @keydown="onInputKeydown"
            />
            <button type="button" class="sso-cancel" tabindex="-1" @click="close">
              {{ i18n.t('app.search-cancel') }}
            </button>
          </div>

          <SearchFilterRow
            v-if="filterable"
            id="sso-filters"
            v-model="filter"
            :label="i18n.t('app.filters')"
            :filters
            :focused="onFilters"
          />

          <div class="sso-body">
            <!-- Listbox role only while options exist: the no-results block
                 renders in this container, and a listbox may hold only options. -->
            <div
              id="sso-list"
              ref="listRef"
              class="sso-list"
              :class="{ side: paneVisible, home: !queryActive }"
              :role="rows.length ? 'listbox' : undefined"
              :aria-label="i18n.t('app.search-placeholder')"
            >
              <div
                v-for="group in groups"
                :key="group.key"
                class="sso-group"
                :class="{ strip: group.strip }"
                role="group"
                :aria-label="group.heading"
              >
                <div class="sso-sect" aria-hidden="true">
                  {{ group.heading }}
                  <span v-if="group.count" class="sso-count">{{ group.count }}</span>
                </div>
                <a
                  v-for="(row, at) in group.rows"
                  :id="`sso-opt-${group.start + at}`"
                  :key="row.key"
                  :href="row.href"
                  :class="[
                    group.strip ? 'sso-face' : 'sso-row',
                    { sel: group.start + at === selected && !onFilters },
                  ]"
                  role="option"
                  :aria-selected="group.start + at === selected"
                  :data-index="group.start + at"
                  tabindex="-1"
                  @click.prevent="activate(row, row.href, $event.metaKey || $event.ctrlKey)"
                  @mousemove="pointAt(group.start + at)"
                >
                  <img
                    v-if="row.portrait"
                    :src="loadCharacterImages()[row.slug ?? '']"
                    loading="lazy"
                    decoding="async"
                    :alt="row.alt"
                    :title="group.strip ? row.alt : undefined"
                    class="sso-portrait"
                  />
                  <span
                    v-else-if="row.item"
                    class="sso-glyph sso-picture"
                    :style="{ background: row.item.item.backdrop }"
                  >
                    <img
                      v-if="row.item.item.image"
                      :src="row.item.item.image"
                      loading="lazy"
                      decoding="async"
                      alt=""
                      :class="{ cutout: row.item.item.cutout }"
                    />
                  </span>
                  <span v-else-if="row.term || row.page" class="sso-glyph" aria-hidden="true">
                    <IconBook v-if="row.term" :size="18" />
                    <IconPage v-else :size="18" />
                  </span>
                  <span v-else class="sso-indent" aria-hidden="true"></span>
                  <span v-if="row.title" class="sso-text">
                    <span class="sso-snip">{{ row.title }}</span>
                    <span v-if="row.sub" class="sso-sub">{{ row.sub }}</span>
                    <span v-else-if="row.snippet" class="sso-sub sso-cut" :lang="row.lang"
                      ><span class="sso-pre">{{ row.snippet.pre }}</span
                      ><mark>{{ row.snippet.match }}</mark
                      ><span class="sso-post">{{ row.snippet.post }}</span></span
                    >
                  </span>
                  <span
                    v-else-if="row.hit && row.snippet"
                    class="sso-snip sso-cut"
                    :class="{ 'sso-skill': row.hit.loc === 'skill-name' }"
                    :lang="row.lang"
                    ><span class="sso-pre">{{ row.snippet.pre }}</span
                    ><mark>{{ row.snippet.match }}</mark
                    ><span class="sso-post">{{ row.snippet.post }}</span></span
                  >
                  <span v-if="row.chip" class="sso-chip">{{ row.chip }}</span>
                </a>
              </div>

              <div
                v-if="queryActive && !shortQuery && results && rows.length === 0"
                class="sso-nores"
              >
                {{ i18n.t('app.search-no-matches', { query: `"${trimmedQuery}"` }) }}
                <span class="sso-hints">{{ i18n.t('app.search-no-matches-hint') }}</span>
              </div>
            </div>

            <div v-if="paneVisible" class="sso-pane">
              <a
                v-if="paneCard && selectedRow"
                :href="paneCard.href"
                class="sso-pane-hit sso-pane-card"
                :class="paneHits.length ? 'sso-pane-item' : 'on'"
                tabindex="-1"
                @click.prevent="
                  activate(selectedRow, paneCard.href, $event.metaKey || $event.ctrlKey)
                "
              >
                <span class="sso-pane-title">{{ paneCard.title }}</span>
                <span class="sso-pane-filed">{{ paneCard.filed }}</span>
                <p v-for="(line, li) in paneCard.lines" :key="li" class="sso-pane-desc">
                  {{ line }}
                </p>
              </a>
              <template v-for="(paneHit, hi) in paneHits" :key="paneHit.key">
                <div v-if="hi > 0" class="sso-pane-div"></div>
                <a
                  :href="paneHit.href"
                  class="sso-pane-hit"
                  :class="{ on: hi === paneHitIndex }"
                  tabindex="-1"
                  @click.prevent="
                    selectedRow &&
                    activate(selectedRow, paneHit.href, $event.metaKey || $event.ctrlKey)
                  "
                  @mousemove="paneHitIndex = hi"
                >
                  <span v-if="paneHit.title" class="sso-pane-title" :lang="paneHit.lang"
                    >{{ paneHit.title.pre }}<mark>{{ paneHit.title.match }}</mark
                    >{{ paneHit.title.post }}</span
                  >
                  <span
                    v-else-if="paneHit.typeLine"
                    class="sso-pane-title"
                    :lang="selectedRow?.item ? paneHit.lang : undefined"
                    >{{ paneHit.typeLine }}</span
                  >
                  <p v-if="paneHit.body" class="sso-pane-desc" :lang="paneHit.lang">
                    <template v-for="(piece, pi) in paneHit.body" :key="pi">
                      <span
                        v-if="piece.kind === 'stat'"
                        :class="['skill-stat-tag', `skill-stat-${piece.tag}`]"
                        >{{ piece.text }}</span
                      >
                      <mark v-else-if="piece.marked">{{ piece.text }}</mark>
                      <span v-else-if="piece.kind === 'value'" class="skill-highlight">{{
                        piece.text
                      }}</span>
                      <template v-else>{{ piece.text }}</template>
                    </template>
                  </p>
                </a>
              </template>
            </div>
          </div>

          <div v-if="streaming" class="sso-note sso-stream">{{ streamingText }}</div>
          <div v-if="shortQuery" class="sso-note">{{ i18n.t('app.search-min-chars') }}</div>
          <div v-if="!queryActive" class="sso-tip">{{ i18n.t('app.search-tip') }}</div>

          <div class="sso-foot">
            <span><kbd>↑</kbd><kbd>↓</kbd> {{ i18n.t('app.search-navigate') }}</span>
            <span v-if="paneHits.length > 1"><kbd>Tab</kbd> {{ i18n.t('app.search-cycle') }}</span>
            <span v-if="selectedRow"
              ><kbd>↵</kbd> {{ i18n.t(selectMode ? 'app.search-select' : 'app.search-open') }}</span
            >
            <span><kbd>esc</kbd> {{ i18n.t('app.search-close') }}</span>
          </div>

          <span class="visually-hidden" aria-live="polite">{{
            queryActive ? countsText : ''
          }}</span>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.sso-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 12vh;
  background: rgba(24, 26, 31, 0.55);
  font-family: var(--font-content);
}

.sso-panel {
  --sso-width: 820px;
  --sso-short: calc(var(--sso-width) * 640 / 820);
  --sso-height: 72vh;
  display: flex;
  flex-direction: column;
  width: min(var(--sso-short), 94vw);
  max-height: min(var(--sso-height), var(--sso-short));
  background: #23262c;
  border: 1px solid #3a3e46;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: var(--shadow-float);
}

.sso-panel.wide {
  width: min(var(--sso-width), 94vw);
}

@media (min-width: 1220px) {
  .sso-backdrop {
    padding-top: 8vh;
  }

  .sso-panel {
    --sso-width: var(--skill-popup-width);
    --sso-height: 84vh;
  }
}

.sso-body {
  display: flex;
  flex: 1;
  min-height: 0;
}

.sso-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 16px;
  border-bottom: 1px solid #33373f;
}

.sso-icon {
  flex-shrink: 0;
  color: #8a8f98;
}

.sso-input {
  flex: 1;
  min-width: 0;
  font: inherit;
  font-size: 1rem;
  color: #fff;
  background: none;
  border: none;
  caret-color: var(--color-accent);
}

.sso-input:focus {
  outline: none;
}

.sso-input::placeholder {
  color: #8a8f98;
}

.sso-cancel {
  display: none;
  font: inherit;
  font-size: 0.9rem;
  color: var(--color-accent);
  background: none;
  border: none;
  cursor: pointer;
}

.sso-sect {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #6b7079;
  padding: 10px 14px 4px;
}

.sso-count {
  font-weight: 400;
  letter-spacing: 0.02em;
}

.sso-list {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: 4px;
}

.sso-list,
.sso-pane {
  scrollbar-width: thin;
  scrollbar-color: var(--scrollbar-thumb-on-dark) transparent;
}

.sso-list::-webkit-scrollbar,
.sso-pane::-webkit-scrollbar {
  width: 6px;
}

.sso-list::-webkit-scrollbar-thumb,
.sso-pane::-webkit-scrollbar-thumb {
  background: var(--scrollbar-thumb-on-dark);
  border-radius: 3px;
}

.sso-list::-webkit-scrollbar-track,
.sso-pane::-webkit-scrollbar-track {
  background: transparent;
}

.sso-list.side {
  flex: 0 0 200px;
  border-right: 1px solid #33373f;
}

.sso-list.side .sso-text .sso-snip {
  white-space: normal;
}

.sso-list.home {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-content: start;
}

.sso-group.strip {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 0 10px 6px;
}

.sso-group.strip .sso-sect {
  flex: 0 0 100%;
  padding: 10px 4px 2px;
}

.sso-face {
  padding: 2px;
  border: 2px solid transparent;
  border-radius: 12px;
  line-height: 0;
  cursor: pointer;
}

.sso-face.sel {
  border-color: var(--color-accent);
}

.sso-list.home .sso-row {
  gap: 9px;
  padding: 6px 14px;
}

.sso-list.home .sso-glyph {
  width: 28px;
  height: 28px;
  border-radius: 7px;
}

/* ---------- detail pane (≥1220px) ---------- */

.sso-pane {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 14px 16px;
}

.sso-pane-hit {
  display: block;
  padding-left: 10px;
  border-left: 2px solid transparent;
  text-decoration: none;
  cursor: pointer;
}

@media (hover: hover) {
  .sso-pane-hit.on {
    border-left-color: var(--color-accent);
  }
}

.sso-pane-title {
  color: var(--color-accent);
  font-weight: 700;
  font-size: var(--reading-subheading-size);
}

.sso-pane-desc {
  margin: 4px 0 2px;
  color: #b8bdc6;
  font-size: var(--reading-secondary-size);
  line-height: 1.6;
}

.sso-pane-filed {
  display: block;
  margin-top: 2px;
  font-size: 0.72rem;
  color: #8a8f98;
}

/* An item's name heads its hits, each titled by a skill's name. */
.sso-pane-item {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 10px;
  margin-bottom: 12px;
}

.sso-pane-item .sso-pane-title {
  color: #fff;
  font-size: 1.05rem;
}

.sso-pane-card .sso-pane-desc {
  white-space: pre-line;
}

.sso-panel mark {
  padding: 1px 3px;
  border-radius: 4px;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

.sso-pane-title mark,
.sso-pane-desc mark {
  background: color-mix(in srgb, #f2c94c 15%, transparent);
  color: #f2c94c;
  font-weight: 700;
}

.sso-pane-div {
  height: 1px;
  margin: 8px 0;
  background: linear-gradient(to right, transparent, #4a4f58, transparent);
}

.sso-row {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 14px;
  cursor: pointer;
  text-decoration: none;
}

.sso-row:hover {
  background: #2c3037;
}

.sso-row.sel {
  background: var(--color-accent-active);
}

.sso-portrait {
  width: 38px;
  height: 38px;
  border-radius: 8px;
  object-fit: cover;
  object-position: center 15%;
  flex-shrink: 0;
}

.sso-indent {
  width: 38px;
  flex-shrink: 0;
}

.sso-glyph {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 8px;
  background: #2c3037;
  color: #9aa0a8;
}

.sso-row:hover .sso-glyph {
  background: #353941;
}

.sso-picture {
  overflow: hidden;
}

.sso-picture img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sso-picture img.cutout {
  width: 84%;
  height: 84%;
  object-fit: contain;
}

.sso-text {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.sso-text .sso-snip {
  flex: none;
}

.sso-sub {
  font-size: 0.76rem;
  color: #8a8f98;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sso-cut {
  display: flex;
  align-items: baseline;
}

.sso-cut mark {
  flex: none;
}

.sso-pre {
  display: flex;
  justify-content: flex-end;
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
}

.sso-post {
  flex: 0 1000 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sso-snip {
  flex: 1;
  min-width: 0;
  font-size: 0.86rem;
  color: #c6cad2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sso-skill {
  color: var(--color-accent);
  font-weight: 700;
}

.sso-text .sso-cut {
  display: flex;
}

.sso-sub mark,
.sso-snip mark {
  background: color-mix(in srgb, var(--color-accent) 15%, transparent);
  color: var(--color-accent);
  font-weight: 700;
}

.sso-row.sel .sso-snip {
  color: #fff;
}

.sso-chip {
  flex-shrink: 0;
  font-size: 0.63rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #b8bdc6;
  background: #33373f;
  padding: 2px 8px;
  border-radius: 999px;
}

.sso-row.sel .sso-sub mark,
.sso-row.sel .sso-snip mark,
.sso-row.sel .sso-chip,
.sso-row.sel .sso-glyph {
  background: rgba(255, 255, 255, 0.18);
  color: #fff;
}

.sso-row.sel .sso-sub {
  color: rgba(255, 255, 255, 0.8);
}

.sso-nores {
  padding: 24px 16px 10px;
  text-align: center;
  color: #9aa0a8;
  font-size: 0.88rem;
}

.sso-hints {
  display: block;
  margin-top: 7px;
  font-size: 0.76rem;
  color: #6b7079;
  line-height: 1.6;
}

.sso-note {
  padding: 8px 14px 4px;
  font-size: 0.76rem;
  color: #8a8f98;
}

.sso-stream {
  font-size: 0.66rem;
  color: #6b7079;
}

.sso-tip {
  padding: 10px 14px 12px;
  font-size: 0.74rem;
  color: #8a8f98;
  border-top: 1px solid #33373f;
}

.sso-foot {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  padding: 8px 14px;
  border-top: 1px solid #33373f;
  font-size: 0.68rem;
  color: #6b7079;
}

/* system-ui rather than the content font: Verdana lacks ↵ and ⇥, so those
   chips would fall back to a font with different metrics than ↑ ↓; one
   family gives every glyph the same box and baseline. */
.sso-foot kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  line-height: 1;
  font-family: system-ui, sans-serif;
  font-size: 0.72rem;
  background: #2c3037;
  border: 1px solid #3f444d;
  border-radius: 4px;
  margin-right: 4px;
  color: #9aa0a8;
}

.sso-enter-active {
  transition: opacity 0.15s ease;
}
.sso-enter-active .sso-panel {
  transition:
    transform 0.12s ease-out,
    opacity 0.12s ease-out;
}
.sso-leave-active {
  transition: opacity 0.08s ease;
}
.sso-enter-from,
.sso-leave-to {
  opacity: 0;
}
.sso-enter-from .sso-panel {
  transform: scale(0.98);
}
@media (prefers-reduced-motion: reduce) {
  .sso-enter-active .sso-panel {
    transition: none;
  }
  .sso-enter-from .sso-panel {
    transform: none;
  }
}

@media (max-width: 768px) {
  .sso-backdrop {
    padding-top: var(--sso-visible-top, 0px);
  }
  .sso-panel {
    width: 100%;
    max-height: none;
    height: var(--sso-visible-height, 100dvh);
    border: none;
    border-radius: 0;
    padding-top: env(safe-area-inset-top);
    padding-bottom: env(safe-area-inset-bottom);
  }
  .sso-cancel {
    display: block;
  }
  .sso-row {
    padding: 12px 14px;
  }
  .sso-portrait,
  .sso-indent,
  .sso-glyph {
    width: 42px;
  }
  .sso-portrait,
  .sso-glyph {
    height: 42px;
  }
  .sso-list.home {
    grid-template-columns: minmax(0, 1fr);
  }
  .sso-list.home .sso-row {
    padding: 8px 14px;
  }
  .sso-foot {
    display: none;
  }
}
</style>
