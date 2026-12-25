<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import SkillReader from '@/components/skill/SkillReader.vue'
import SkillsSelection from '@/components/SkillsSelection.vue'
import BottomSheet from '@/components/ui/BottomSheet.vue'
import { useHoverDrawer } from '@/composables/useHoverDrawer'
import type { SkillLocale } from '@/lib/types/i18n'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { TABLET_MAX_WIDTH } from '@/utils/breakpoints'
import { hasSkillLocale } from '@/utils/skillLocale'
import { viewportHeight } from '@/utils/viewport'

const props = defineProps<{
  // null on the /skills index (empty reader); a hero slug on a skill page.
  slug: string | null
  // Skill-text language: the route prefix on skill pages, the effective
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

// Above the phone layout the hero list is a drawer at the right edge. A hero's
// page gives the reader the whole width and opens the drawer from a tab. The
// index, and an address that names no hero, hold it open beside the empty
// reader.
const reading = computed(() => props.slug !== null && hasSkillLocale(props.slug))
const drawerHeld = computed(() => !reading.value)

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
// The held drawer takes its height from styles, and the point has no box in
// the phone layout.
const drawerHeight = ref<number | null>(null)
const fitDrawer = (): void => {
  const anchor = drawer.value
  if (!anchor?.getClientRects().length) return
  const gap = parseFloat(getComputedStyle(anchor).top)
  drawerHeight.value = viewportHeight() - anchor.getBoundingClientRect().top - gap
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

// Mobile: the hero list is a pull-up sheet. It opens on the empty /skills index,
// stays peeked on a hero page (so it doesn't cover the reader), and collapses
// when navigating to a hero. Tapping the empty reader re-reveals it.
const expanded = ref(false)
const sheet = ref<InstanceType<typeof BottomSheet> | null>(null)
// A pick of the hero already shown, in the list or through its search, goes to
// the same hero, so the watch below never hears of it.
onUnmounted(
  useRouter().afterEach(() => {
    if (!reading.value) return
    closeDrawer()
    expanded.value = false
  }),
)
// Keyed on slug AND lang: a search result can land on the same hero in
// another language, which should collapse the sheet like any navigation.
watch(
  () => [props.slug, props.lang] as const,
  ([slug], [previousSlug]) => {
    if (slug === null && previousSlug !== null) sheet.value?.expand()
    else expanded.value = false
    closeDrawer()
    // The drawer follows the page down, so a hero can be picked from far down
    // the page: jump back to the top of the new one. A change of language
    // alone keeps the place. The mobile sheet (<= TABLET_MAX_WIDTH) collapses
    // to reveal the page, so it skips the scroll.
    if (!slug || slug === previousSlug || typeof window === 'undefined') return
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
      <SkillReader class="skills-reader" :slug :lang @empty-click="sheet?.expand()" />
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
          {{ i18n.t('app.heroes') }}
        </button>
        <div class="skills-drawer-clip">
          <div ref="drawerPanel" class="skills-drawer-slide">
            <BottomSheet
              ref="sheet"
              v-model:expanded="expanded"
              :initial-expanded="!slug"
              desktop-drawer
            >
              <SkillsSelection
                :characters="gameDataStore.characters"
                :link-locale="lang"
                :current-slug="slug"
                :names-only
              />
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
</style>
