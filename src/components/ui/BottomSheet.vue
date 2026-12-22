<script setup lang="ts">
import { computed, useTemplateRef, watch } from 'vue'

import {
  SHEET_EXPANDED_FRACTION,
  SHEET_PEEK_PX,
  useBottomSheet,
  useTapOutsideBottomSheet,
} from '@/composables/useBottomSheet'
import { closeDropdowns } from '@/composables/useDropdown'
import { useScrollLock } from '@/composables/useScrollLock'

// Shared side panel: a card column or the panel of an edge drawer on desktop,
// a drag-to-resize pull-up sheet on mobile.
// The slot holds the page's content (tabs / hero list); its own fill + scroll
// stays in the page since each content component scrolls differently.
const {
  initialExpanded = false,
  desktopRail = true,
  desktopDrawer = false,
  flush = false,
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
}>()

// Two-way so the page can open/collapse it (e.g. on a grid-cell tap) while the
// drag gesture writes back through the same model.
const expanded = defineModel<boolean>('expanded', { default: false })

const emit = defineEmits<{ dismiss: [] }>()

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
} = useBottomSheet({ initialExpanded })

// CSS vars so the pre-mount CSS fallback derives from the same sizes the
// composable uses (SSR-safe). The composable overrides height/transform inline
// once mounted.
const sheetVars = {
  '--sheet-peek': `${SHEET_PEEK_PX}px`,
  '--sheet-expanded': `${SHEET_EXPANDED_FRACTION * 100}vh`,
}

watch(sheetExpanded, (v) => (expanded.value = v))
watch(expanded, (v) => (sheetExpanded.value = !!v), { immediate: true })

// A collapsing sheet carries its dropdowns' triggers off screen, and the tap
// or drag that collapsed it is no click outside them. Only its own: the tap on
// the site header that collapses it may be opening a header menu. Its content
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
useTapOutsideBottomSheet(dismiss)

// The release that expanded the sheet can land its synthesized click on the
// backdrop before the glide reaches the finger, which would dismiss the sheet
// it just opened.
const onBackdropClick = () => {
  if (justToggled()) return
  dismiss()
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
  if (justToggled()) {
    e.stopPropagation()
    e.preventDefault()
    return
  }
  if (expanded.value) return
  e.stopPropagation()
  e.preventDefault()
  sheetExpanded.value = true
}
</script>

<template>
  <div v-if="expanded && narrow" class="sheet-backdrop" @click="onBackdropClick" />
  <div
    ref="sheet"
    class="bottom-sheet page-panel page-panel-primary"
    :class="{
      flush,
      'is-dragging': dragging,
      'is-snapping': snapping,
      'is-collapsed': !expanded,
      'desktop-rail': desktopRail,
      'desktop-drawer': desktopDrawer,
    }"
    :style="[sheetVars, sheetStyle]"
    @click.capture="onSheetClickCapture"
  >
    <div
      class="sheet-handle-area"
      @touchstart.passive="onTouchStart"
      @touchmove.passive="onTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="onTouchEnd"
      @mousedown="onMouseDown"
    >
      <span class="sheet-handle" />
    </div>
    <!-- Hosts the overscroll-to-collapse listeners; transparent to layout. -->
    <div
      class="sheet-content"
      @touchstart.passive="onContentTouchStart"
      @touchmove="onContentTouchMove"
      @touchend="onContentTouchEnd"
      @touchcancel="onContentTouchEnd"
      @mousedown="onContentMouseDown"
    >
      <slot />
    </div>
  </div>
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

.sheet-content {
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
  z-index: calc(var(--z-site-header) - 1);
}

@media (max-width: 768px) {
  .bottom-sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    height: var(--sheet-expanded);
    padding: 0;
    --bar-offset: 0px;
    --tabview-side-border: 0;
    --tabview-radius: 0;
    border-radius: var(--radius-large) var(--radius-large) 0 0;
    box-shadow: 0 -6px 24px rgba(0, 0, 0, 0.25);
    z-index: var(--z-sheet);
    overflow: hidden;
    transform: translateY(calc(var(--sheet-expanded) - var(--sheet-peek)));
    transition: transform 0.5s var(--ease-sheet);
  }
  .bottom-sheet.is-dragging,
  .bottom-sheet.is-snapping {
    transition: none;
  }
  .bottom-sheet.is-collapsed {
    touch-action: none;
  }
  .bottom-sheet.is-collapsed:not(.is-dragging) {
    z-index: calc(var(--z-site-header) - 1);
  }

  .sheet-handle-area {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 28px;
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
