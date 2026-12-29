<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import SkillKindPage from '@/components/skill/SkillKindPage.vue'
import SkillKindPanel from '@/components/skill/SkillKindPanel.vue'
import SkillReader from '@/components/skill/SkillReader.vue'
import SkillsSelection from '@/components/SkillsSelection.vue'
import BottomSheet from '@/components/ui/BottomSheet.vue'
import type { TabItem } from '@/components/ui/TabList.vue'
import TabView from '@/components/ui/TabView.vue'
import { useChipLink } from '@/composables/useChipLink'
import { useHoverDrawer } from '@/composables/useHoverDrawer'
import { useKindChips } from '@/composables/useKindChips'
import { scrollPageToTop } from '@/composables/useScrollLock'
import { isDuelKind, skillGroupOf, type SkillGroup, type SkillKind } from '@/lib/skillKinds'
import type { SkillLocale } from '@/lib/types/i18n'
import type { TagPick } from '@/lib/types/skill'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { TABLET_MAX_WIDTH } from '@/utils/breakpoints'
import { loadSkillItems, skillItems } from '@/utils/skillItems'
import { hasSkillLocale } from '@/utils/skillLocale'
import { skillKindLabel, skillsMenu } from '@/utils/skillsMenu'
import { viewportHeight } from '@/utils/viewport'

const props = defineProps<{
  // A hero's page; null on the /skills index (empty reader) and on the page of
  // a kind.
  slug: string | null
  // The page that lists the phantimals, the artifacts or an Honor Duel kind.
  kind: SkillKind | null
  // Skill-text language: the route prefix where there is one, the effective
  // preference on the /skills index. Chrome labels come from the store.
  lang: SkillLocale
}>()

// initializeContentData (unlike initializeData) runs during SSG too, so the
// hero list's crawlable skill links pre-render into the static HTML.
const gameDataStore = useGameDataStore()
gameDataStore.initializeContentData()

// The picker repeated on every baked hero page would be most of each page and
// of the build's time, so those pages bake its links as plain hero names and
// the browser draws the picker in their place.
const namesOnly = import.meta.env.SSR && props.slug !== null

const i18n = useI18nStore()

// A tab changes the list in the panel alone: the page changes with a pick in a
// list. The baked pages have their tabs as links, since search engines find no
// others there to the pages of the other kinds.
const tabs = computed<TabItem[]>(() =>
  skillsMenu(i18n.currentLocale, props.lang).flatMap(({ key, label, entries }): TabItem[] => {
    const lists = entries.map((entry) => ({
      key: entry.key,
      label: entry.label,
      ...(import.meta.env.SSR && { to: entry.to }),
    }))
    return key === 'general' ? lists : [{ key, label, to: lists[0]!.to, secondary: lists }]
  }),
)
const openTab = ref<SkillGroup | 'heroes'>('heroes')
const openDuelTab = ref<Record<'honor-duel', SkillKind>>({ 'honor-duel': 'hd-units' })
// The kind the panel lists; null for the heroes.
const list = computed<SkillKind | null>(() => {
  if (openTab.value === 'heroes') return null
  return openTab.value === 'honor-duel' ? openDuelTab.value['honor-duel'] : openTab.value
})
const openList = (kind: SkillKind | null): void => {
  openTab.value = kind ? skillGroupOf(kind) : 'heroes'
  if (kind && isDuelKind(kind)) openDuelTab.value = { 'honor-duel': kind }
}
openList(props.kind)

// The route's guard loads what the page shows, so only a list the page doesn't
// show is loaded here.
const listFailed = ref(false)
watch([list, () => props.lang], async ([kind, lang]) => {
  listFailed.value = false
  if (!kind || kind === props.kind) return
  try {
    await loadSkillItems(kind, lang)
  } catch {
    if (list.value === kind) listFailed.value = true
  }
})

const listItems = computed(() => (list.value ? skillItems(list.value) : []))

// The chips that are on over the text. They are held here because the page is rebuilt
// for each language.
const picks = ref<readonly TagPick[]>([])
const pageItems = computed(() => (props.kind ? skillItems(props.kind) : []))
const { headerChips, toggle, clear, shown } = useKindChips(() => pageItems.value, picks)
const { follow, arrive } = useChipLink(picks)

// The item the address links to, marked on the page and in the panel, and the
// chip it names. Read after mount, as the baked page has neither. A chip leaves
// less on the page than the browser found the linked place on.
const route = useRoute()
const showLinked = (): void => {
  if (route.hash)
    void nextTick(() => document.getElementById(route.hash.slice(1))?.scrollIntoView())
}
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
  follow(route)
  if (picks.value.length > 0) showLinked()
})
const linked = computed(() => (mounted.value && props.kind ? route.hash.slice(1) : ''))

// Above the phone layout the panel is a drawer at the right edge, which a tab
// opens, so that the reader has the whole width. Where there is nothing to read,
// on the index and at an address that names no hero, it is held open beside it.
const reading = computed(
  () => props.kind !== null || (props.slug !== null && hasSkillLocale(props.slug)),
)
const drawerHeld = computed(() => !reading.value)
const drawerTabLabel = computed(() =>
  list.value ? skillKindLabel(list.value, i18n.currentLocale) : i18n.t('app.heroes'),
)

const drawer = ref<HTMLElement | null>(null)
const drawerTab = ref<HTMLElement | null>(null)
const drawerPanel = ref<HTMLElement | null>(null)
const {
  open: drawerOpen,
  onTabEnter,
  onTabPress,
  close: closeDrawer,
} = useHoverDrawer({ tabRef: drawerTab, panelRef: drawerPanel, held: drawerHeld })

// A drawer opened from the tab hangs from a point that stays near the top of
// the window once the page scrolls, so the room under it changes with the
// scroll. It keeps the gap below it that the point keeps above it when stuck.
// The one held beside the empty reader takes its height from styles, and the
// point has no box in the phone layout.
const drawerHeight = ref<number | null>(null)
const fitDrawer = (): void => {
  const anchor = drawer.value
  if (!anchor?.getClientRects().length) return
  const gap = parseFloat(getComputedStyle(anchor).top)
  const { top } = anchor.getBoundingClientRect()
  drawerHeight.value = viewportHeight() - top - gap
}
const followPage = (on: boolean): void => {
  const act = on ? 'addEventListener' : 'removeEventListener'
  window[act]('scroll', fitDrawer, { passive: true })
  window[act]('resize', fitDrawer)
}
onMounted(() => {
  watch(
    [drawerOpen, drawerHeld],
    ([open, held]) => {
      const measured = open && !held
      if (measured) fitDrawer()
      followPage(measured)
    },
    { immediate: true, flush: 'post' },
  )
})
onUnmounted(() => followPage(false))

// A list opens at its top.
const panelEl = ref<HTMLElement | null>(null)
watch(list, () => panelEl.value && (panelEl.value.scrollTop = 0), { flush: 'post' })

// Mobile: the panel is a pull-up sheet. It opens on the empty /skills index,
// stays peeked on the other pages (so it doesn't cover the reader), and
// collapses when navigating to one. Tapping the empty reader re-reveals it.
const expanded = ref(false)
const sheet = ref<InstanceType<typeof BottomSheet> | null>(null)
// Every arrival is handled here, a pick of the hero or item already shown
// included, which goes to the same address and changes no prop.
onUnmounted(
  useRouter().afterEach((to, from, failure) => {
    if (!arrive(to, from, failure)) return
    // The panel stays on its list through a change of language alone.
    const kind = to.meta.skillKind ?? null
    const isSamePage = kind === (from.meta.skillKind ?? null) && to.params.name === from.params.name
    if (!isSamePage || to.path === from.path || to.hash !== from.hash) openList(kind)
    // A link to the part the address already named, on a page the chips had cut down.
    if (to.path === from.path && to.hash === from.hash) showLinked()
    // The index writes the hero list's filter into its address.
    if (to.name === 'skills') return
    closeDrawer()
    expanded.value = false
  }),
)
watch(
  () => [props.slug, props.kind] as const,
  ([slug, kind], [, previousKind]) => {
    if (slug === null && kind === null) sheet.value?.expand()
    if (kind !== previousKind) return scrollPageToTop()
    // The drawer follows the page down, so a hero can be picked from far down
    // the page: jump back to the top of the new one. The mobile sheet
    // (<= TABLET_MAX_WIDTH) collapses to reveal the page, so it skips the scroll.
    if (!slug || typeof window === 'undefined') return
    const isMobileSheet = window.matchMedia(`(max-width: ${TABLET_MAX_WIDTH}px)`).matches
    if (!isMobileSheet) window.scrollTo(0, 0)
  },
)
</script>

<template>
  <main class="sheet-page">
    <div
      class="skills-layout"
      :class="{ reading }"
      :style="drawerHeight === null ? undefined : { '--skills-drawer-height': `${drawerHeight}px` }"
    >
      <!-- Rebuilt per kind and language: its setup writes the page's head. -->
      <SkillKindPage
        v-if="kind"
        :key="`${kind}:${lang}`"
        class="skills-reader"
        :kind
        :items="shown"
        :chips="headerChips"
        :resettable="picks.length > 0"
        :lang
        :linked
        @toggle="toggle"
        @clear="clear"
      />
      <SkillReader
        v-else
        v-model:picks="picks"
        class="skills-reader"
        :slug
        :lang
        @empty-click="sheet?.expand()"
      />
      <!-- The three wrappers only take shape above the phone layout: a point
           that follows the page down, a box that clips the drawer while it is
           away, and the part that slides. -->
      <div ref="drawer" class="skills-drawer" :class="{ open: drawerOpen }">
        <button
          v-if="reading"
          ref="drawerTab"
          type="button"
          class="skills-drawer-tab"
          :aria-expanded="drawerOpen"
          @pointerenter="onTabEnter"
          @click="onTabPress"
        >
          {{ drawerTabLabel }}
        </button>
        <div class="skills-drawer-clip">
          <div ref="drawerPanel" class="skills-drawer-slide">
            <BottomSheet
              ref="sheet"
              v-model:expanded="expanded"
              :initial-expanded="!slug && !kind"
              desktop-drawer
              flush
            >
              <TabView v-model="openTab" v-model:secondary="openDuelTab" :tabs fill>
                <div ref="panelEl" v-scroll-chain class="skills-panel">
                  <!-- Kept, so that the filters of a list outlast a look at another. -->
                  <KeepAlive>
                    <SkillKindPanel
                      v-if="list"
                      :key="list"
                      :kind="list"
                      :items="listItems"
                      :lang
                      :linked="list === kind ? linked : ''"
                      :loaded="listItems.length > 0"
                      :failed="listFailed"
                    />
                    <SkillsSelection
                      v-else
                      :characters="gameDataStore.characters"
                      :link-locale="lang"
                      :current-slug="slug"
                      :names-only
                    />
                  </KeepAlive>
                </div>
              </TabView>
            </BottomSheet>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.skills-layout {
  display: flex;
  flex-direction: column;
  gap: var(--stack-gap);
  width: 100%;
}

.skills-drawer,
.skills-drawer-clip,
.skills-drawer-slide {
  display: contents;
}

.skills-drawer-tab {
  display: none;
}

.skills-panel {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  /* Contain overscroll so collapsing the sheet doesn't pull/refresh the page. */
  overscroll-behavior: contain;
}

@media (min-width: 769px) {
  .skills-layout {
    --skills-drawer-width: clamp(min(537px, 50vw), 37.5vw, 720px);
    --skills-drawer-shadow-room: 40px;
    --skills-drawer-open-time: 0.35s;
    --skills-drawer-close-time: 0.25s;
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  .skills-layout > .skills-reader {
    grid-area: 1 / 1;
    justify-self: center;
    width: 100%;
    max-width: 2840px;
  }

  .skills-layout:not(.reading) > .skills-reader {
    justify-self: start;
    width: calc(100% - var(--skills-drawer-width) + var(--page-inset) - var(--stack-gap));
  }

  .skills-layout > .skills-drawer {
    display: block;
    grid-area: 1 / 1;
    justify-self: end;
    align-self: start;
    position: sticky;
    top: var(--spacing-lg);
    z-index: 10;
    width: 0;
    height: 0;
  }

  .skills-layout:not(.reading) > .skills-drawer {
    align-self: stretch;
    height: auto;
  }

  .skills-layout .skills-drawer-tab {
    display: block;
    position: absolute;
    top: calc(2 * var(--spacing-2xl));
    right: calc(-1 * var(--page-inset));
    padding: var(--spacing-md) var(--spacing-sm);
    border: 0;
    border-radius: var(--radius-large) 0 0 var(--radius-large);
    background: var(--color-primary);
    box-shadow: var(--shadow-float);
    color: #fff;
    font-family: inherit;
    font-size: var(--control-font-size);
    font-weight: var(--control-font-weight);
    letter-spacing: 0.04em;
    white-space: nowrap;
    writing-mode: vertical-rl;
    cursor: pointer;
    transition: transform var(--skills-drawer-close-time) var(--ease-sheet);
  }

  /* Closing slides the tab back, possibly under a mouse still moving after a
     pick, and the drawer would open again. */
  .skills-layout .skills-drawer:not(.open) > .skills-drawer-tab {
    animation: skills-drawer-tab-passes var(--skills-drawer-close-time);
  }

  @keyframes skills-drawer-tab-passes {
    from,
    to {
      pointer-events: none;
    }
  }

  .skills-layout .open > .skills-drawer-tab {
    transform: translateX(calc(-1 * var(--skills-drawer-width)));
    transition-duration: var(--skills-drawer-open-time);
  }

  .skills-layout .skills-drawer-clip {
    display: block;
    position: absolute;
    top: 0;
    right: calc(-1 * var(--page-inset));
    width: calc(var(--skills-drawer-width) + var(--skills-drawer-shadow-room));
    height: var(--skills-drawer-height, calc(100vh - 2 * var(--spacing-lg)));
    padding-left: var(--skills-drawer-shadow-room);
    overflow: hidden;
    pointer-events: none;
    visibility: hidden;
    transition: visibility 0s var(--skills-drawer-close-time);
  }

  .skills-layout:not(.reading) .skills-drawer-clip {
    height: 100%;
  }

  .skills-layout .open > .skills-drawer-clip {
    visibility: visible;
    transition-delay: 0s;
  }

  .skills-layout .skills-drawer-slide {
    display: block;
    height: 100%;
    transform: translateX(100%);
    transition: transform var(--skills-drawer-close-time) var(--ease-sheet);
    pointer-events: auto;
  }

  .skills-layout .open .skills-drawer-slide {
    transform: none;
    transition-duration: var(--skills-drawer-open-time);
  }
}

@media (max-width: 768px) {
  .skills-panel {
    padding-bottom: var(--spacing-md);
  }
}
</style>
