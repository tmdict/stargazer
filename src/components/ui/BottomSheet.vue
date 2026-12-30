<script setup lang="ts">
import { computed, onMounted, onUnmounted, provide, useTemplateRef, watch } from 'vue'

import {
  PAGE_BAR_PX,
  SHEET_EXPANDED_FRACTION,
  SHEET_PEEK_PX,
  useBottomSheet,
} from '@/composables/useBottomSheet'
import { closeDropdowns } from '@/composables/useDropdown'
import { SHEET_BAR } from '@/composables/usePageControls'
import { useScrollLock } from '@/composables/useScrollLock'
import { useI18nStore } from '@/stores/i18n'
import { focusedElement, isComposing, isKeyClick } from '@/utils/keyboard'
import { viewportHeight } from '@/utils/viewport'

// Shared side panel: a card column or the panel of an edge drawer on desktop,
// a drag-to-resize pull-up sheet on mobile.
// The slot holds the page's content (tabs / hero list); its own fill + scroll
// stays in the page since each content component scrolls differently.
const {
  initialExpanded = false,
  desktopRail = true,
  desktopDrawer = false,
  flush = false,
  overBar = false,
} = defineProps<{
  /** Start expanded (vs. peeked) on first mobile mount. */
  initialExpanded?: boolean
  /**
   * Wide screens: height-cap it as a side column (the two-column Arena layout, so
   * long content scrolls within it). Off = a full-width card that flows in the
   * page below the grid (the single-column 5 v 5 layout). Mobile is a sheet either way.
   */
  desktopRail?: boolean
  /**
   * Above the phone layout: the panel of a drawer on the window's right edge.
   * It fills the height of the holder the page slides, and its frame is open
   * on the right.
   */
  desktopDrawer?: boolean
  /** No padding of its own on wide screens, for content that pads itself (a TabView). */
  flush?: boolean
  /**
   * On a phone, the page has a bar (PageControls), which is fixed to the bottom
   * edge: the sheet stands on it, open or closed.
   */
  overBar?: boolean
}>()

const standsOn = overBar ? PAGE_BAR_PX : 0

// Two-way so the page can open/collapse it (e.g. on a grid-cell tap) while the
// drag gesture writes back through the same model.
const expanded = defineModel<boolean>('expanded', { default: false })

const emit = defineEmits<{ dismiss: [] }>()

const i18n = useI18nStore()

const {
  expanded: sheetExpanded,
  narrow,
  justToggled,
  dragging,
  snapping,
  sheetStyle,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onMouseDown,
  onContentTouchStart,
  onContentTouchMove,
  onContentTouchEnd,
  onContentMouseDown,
} = useBottomSheet({ initialExpanded, standsOn })

// CSS vars so the pre-mount CSS fallback derives from the same sizes the
// composable uses (SSR-safe). The composable overrides height/transform inline
// once mounted. The bar's height is its token here, since a pre-rendered page
// doesn't know the browser.
const sheetVars = {
  '--sheet-peek': `${SHEET_PEEK_PX}px`,
  '--sheet-expanded': `calc(${SHEET_EXPANDED_FRACTION * 100}vh - ${overBar ? 'var(--page-bar-height)' : '0px'})`,
}

watch(sheetExpanded, (v) => (expanded.value = v))
watch(expanded, (v) => (sheetExpanded.value = !!v), { immediate: true })

// A collapsing sheet carries its dropdowns' triggers off screen, and the tap
// or drag that collapsed it is no click outside them. Only its own: the press on
// the page's bar that collapses it may be opening a name box there. Its content
// goes back to the top, which is what the peek shows; the scrolling part is the
// page's own, somewhere in the slot.
//
// On iOS Safari a part that can scroll does not keep a position set here: it
// draws blank and comes back where it was. With its scrolling off it keeps the
// position, so each part sent to the top stays off until the sheet opens, or
// until the screen is wide enough that there is no sheet.
const sheet = useTemplateRef<HTMLElement>('sheet')
const heldAtTop: HTMLElement[] = []
const releaseScrolling = () => {
  for (const part of heldAtTop.splice(0)) part.style.overflow = ''
}
watch(sheetExpanded, (open) => {
  if (open) return releaseScrolling()
  if (!narrow.value || !sheet.value) return
  closeDropdowns(sheet.value)
  for (const part of sheet.value.querySelectorAll<HTMLElement>('*')) {
    if (part.scrollTop <= 0) continue
    part.style.overflow = 'hidden'
    part.scrollTop = 0
    heldAtTop.push(part)
  }
})
watch(narrow, (isNarrow) => {
  if (!isNarrow) releaseScrolling()
})

// Lock the page behind while the sheet is expanded on mobile, so dragging
// anywhere off the sheet can't scroll the page underneath. No-op on desktop,
// where the sheet is a static column.
useScrollLock(computed(() => narrow.value && expanded.value))

const dismiss = () => {
  if (!narrow.value || !sheetExpanded.value) return
  sheetExpanded.value = false
  emit('dismiss')
}

// The release that expanded the sheet can land its synthesized click on the
// backdrop before the glide reaches the finger, which would dismiss the sheet
// it just opened.
const onBackdropClick = () => {
  if (justToggled()) return
  dismiss()
}

// The page's bar stays in reach under an open sheet, and its buttons act on what
// the sheet covers. The click's path still holds the bar when the press took the
// label under it off the page, as a two-step confirm does.
const onWindowClick = (e: MouseEvent) => {
  if (e.composedPath().some((el) => el instanceof Element && el.matches('[data-page-bar]')))
    dismiss()
}

// The bar of controls written inside the sheet goes beside it: in it, the bar
// would slide away with the sheet.
const bar = useTemplateRef<HTMLElement>('bar')
provide(SHEET_BAR, bar)

// A press on the handle is the drag's to answer, and only a key press is left
// to the click. The collapsed sheet opens on any click (onSheetClickCapture).
const onHandleClick = (e: MouseEvent) => {
  if (isKeyClick(e)) sheetExpanded.value = false
}

// Heard last, on the window, so that a popup, a name being edited or the
// roster's Select mode answers the key before the sheet does.
const onKeyDown = (e: KeyboardEvent) => {
  if (e.key !== 'Escape' || e.defaultPrevented || isComposing(e)) return
  if ([sheet.value, bar.value].some((el) => el?.contains(document.activeElement))) dismiss()
}
onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('click', onWindowClick)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('click', onWindowClick)
})

// The keyboard never works out of sight: a sheet opened with a key press on the
// board takes the focus and gives it back as it closes, one that closes over
// its own focus keeps it on the handle, and the focus going into the part a
// collapsed sheet hides opens it.
const handle = useTemplateRef<HTMLElement>('handle')
let opener: HTMLElement | SVGElement | null = null
watch(sheetExpanded, (open) => {
  const active = focusedElement()
  if (!narrow.value || !active) return
  const inside = !!sheet.value?.contains(active)
  if (open) {
    opener = !inside && active.matches(':focus-visible') ? active : null
    if (opener) handle.value?.focus()
    return
  }
  if (inside && (opener || active.matches(':focus-visible')))
    (opener ?? handle.value)?.focus({ preventScroll: true })
  opener = null
})
const onContentFocus = (e: FocusEvent) => {
  const target = e.target as HTMLElement
  if (!narrow.value || sheetExpanded.value || !target.matches(':focus-visible')) return
  if (target.getBoundingClientRect().bottom > viewportHeight() - standsOn)
    sheetExpanded.value = true
}

// Imperative open for "tap the empty content to reveal the panel": a no-op on
// desktop, where there is no sheet.
const expand = () => {
  if (narrow.value) sheetExpanded.value = true
}
defineExpose({ expand })

// While collapsed, the peek shows the top of the content (e.g. the tabs). Swallow
// clicks there in the capture phase so a tap only expands the sheet instead of
// also triggering the control underneath. Swipe-to-expand is unaffected (touch
// events, not clicks). No-op on desktop.
//
// A toggling release also synthesizes a click that hit-tests against content
// slid under the finger mid-glide: it would press whatever landed there (the
// search trigger, a hero) or, after a collapse, re-expand the sheet through
// the peek branch — so the justToggled branch swallows it.
const onSheetClickCapture = (e: MouseEvent) => {
  if (!narrow.value) return
  if (justToggled() && !isKeyClick(e)) {
    e.stopPropagation()
    e.preventDefault()
    return
  }
  if (expanded.value) return
  e.stopPropagation()
  e.preventDefault()
  sheetExpanded.value = true
}

// The mouse press synthesized ahead of that click would focus a field it lands
// on, which opens the phone's keyboard.
const onSheetMouseDownCapture = (e: MouseEvent) => {
  if (narrow.value && justToggled()) e.preventDefault()
}
</script>

<template>
  <div v-if="expanded && narrow" class="sheet-backdrop" @click="onBackdropClick" />
  <div
    ref="sheet"
    class="bottom-sheet page-panel page-panel-primary"
    :class="{
      flush,
      'over-bar': overBar,
      'is-dragging': dragging,
      'is-snapping': snapping,
      'is-collapsed': !expanded,
      'desktop-rail': desktopRail,
      'desktop-drawer': desktopDrawer,
    }"
    :style="[sheetVars, sheetStyle]"
    @mousedown.capture="onSheetMouseDownCapture"
    @click.capture="onSheetClickCapture"
  >
    <button
      ref="handle"
      type="button"
      class="sheet-handle-area"
      :aria-label="i18n.t('app.sheet-panel')"
      :aria-expanded="expanded"
      @click="onHandleClick"
      @touchstart.passive="onTouchStart"
      @touchmove.passive="onTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="onTouchEnd"
      @mousedown="onMouseDown"
    >
      <span class="sheet-handle" />
    </button>
    <!-- Hosts the overscroll-to-collapse listeners; transparent to layout. -->
    <div
      class="sheet-content"
      @touchstart.passive="onContentTouchStart"
      @touchmove="onContentTouchMove"
      @touchend="onContentTouchEnd"
      @touchcancel="onContentTouchEnd"
      @mousedown="onContentMouseDown"
      @focusin="onContentFocus"
    >
      <slot />
    </div>
  </div>
  <div v-if="narrow" ref="bar" class="bar-holder" />
</template>

<style scoped>
.bottom-sheet {
  width: 100%;
  padding: 2em var(--content-padding-x);
  display: flex;
  flex-direction: column;
}

.bottom-sheet.flush {
  padding: 0;
}

.sheet-handle-area {
  display: none;
}

.sheet-content,
.bar-holder {
  display: contents;
}

@media (min-width: 1220px) {
  .bottom-sheet.desktop-rail {
    flex: 1 1 auto;
    min-width: 0;
    max-height: 100vh;
    container-type: inline-size;
  }
}

@media (min-width: 769px) {
  .bottom-sheet.desktop-drawer {
    height: 100%;
    max-height: none;
    border-right: 0;
    border-radius: var(--panel-radius) 0 0 var(--panel-radius);
    box-shadow: var(--shadow-float);
    container-type: inline-size;
  }
}

.sheet-backdrop {
  position: fixed;
  inset: 0;
  z-index: calc(var(--z-sheet) - 1);
  background: rgba(0, 0, 0, 0.2);
  animation: sheet-backdrop-in 0.2s ease;
}

@keyframes sheet-backdrop-in {
  from {
    opacity: 0;
  }
}

@media (max-width: 768px) {
  .bottom-sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    height: var(--sheet-expanded);
    padding: 0;
    --tabview-side-border: 0;
    --tabview-radius: 0;
    border-radius: var(--radius-large) var(--radius-large) 0 0;
    box-shadow: 0 -6px 24px rgba(0, 0, 0, 0.25);
    z-index: var(--z-sheet);
    overflow: hidden;
    transform: translateY(calc(var(--sheet-expanded) - var(--sheet-peek)));
    transition: transform 0.5s var(--ease-sheet);
  }
  .bottom-sheet.over-bar {
    bottom: var(--page-bar-height);
  }
  .bottom-sheet.is-dragging,
  .bottom-sheet.is-snapping {
    transition: none;
  }
  .bottom-sheet.is-collapsed {
    touch-action: none;
  }

  .sheet-handle-area {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 28px;
    padding: 0;
    border: none;
    background: none;
    touch-action: none;
    cursor: grab;
  }
  .sheet-handle {
    width: 40px;
    height: 4px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--color-contrast) 22%, transparent);
  }
}
</style>
