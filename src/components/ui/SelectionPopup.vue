<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, onUnmounted, ref, watch } from 'vue'

import { tabTrap } from '@/composables/useFocusTrap'
import { useOverlay } from '@/composables/useOverlay'
import type { Point } from '@/lib/layout'
import { clampX, clampY, VIEWPORT_MARGIN, viewportHeight, viewportWidth } from '@/utils/viewport'

import '@/styles/content.css'

// Shared chrome for the selection popups (the on-grid character / artifact
// pickers and the import review's): a fixed-positioned, click-outside-dismissing
// panel. Consumers supply the grid of selectable items via the default slot.
// It closes on mouse-leave unless keepOnLeave, so it is a dropdown boundary
// (usePanelFit): a dropdown list inside stays within it, and picking an item
// never leaves the cursor outside the popup.
const props = defineProps<{
  // What a screen reader calls the popup.
  label: string
  // Omit to open under the button that toggles the popup.
  position?: Point
  // Layer above an open modal (the match import's review picker); the default
  // layer sits under the modal overlay.
  overModal?: boolean
  // Stay when the mouse leaves: the import reviews' hero and artifact pickers
  // and the shop's close on a pick, a press outside or Escape.
  keepOnLeave?: boolean
  // Sit in the middle of the screen instead of at the anchor: a popup that
  // nearly fills a phone screen leaves an even margin to tap outside.
  centered?: boolean
  // The position is the popup's bottom left corner: it opens above what the
  // caller anchors it to.
  above?: boolean
  // The button that opened the popup and toggles it. A click on it is the
  // button's own, so the popup can hear every other click before what was
  // clicked answers it, and another button's popup opens after this one closed.
  toggle?: HTMLElement | null
}>()

const emit = defineEmits<{
  close: []
}>()

const popupRef = ref<HTMLElement>()

// What held the keyboard when the popup opened. Read here and not once
// mounted, by when a child's search box may have taken the focus.
const opener = typeof document === 'undefined' ? null : document.activeElement

const anchor = computed<Point>(() => {
  if (props.position) return props.position
  const rect = props.toggle?.getBoundingClientRect()
  return rect ? { x: rect.left, y: rect.bottom + 4 } : { x: 0, y: 0 }
})

// Keep the panel fully on screen: render at the anchor, then shift it back
// inside the viewport (minus a margin) if it would overflow an edge.
const coords = ref({ ...anchor.value })

const reposition = () => {
  const el = popupRef.value
  if (!el) return
  const { width, height } = el.getBoundingClientRect()
  if (props.centered) {
    coords.value = { x: (viewportWidth() - width) / 2, y: (viewportHeight() - height) / 2 }
    return
  }
  coords.value = {
    x: clampX(anchor.value.x, width, VIEWPORT_MARGIN),
    y: clampY(anchor.value.y - (props.above ? height : 0), height, VIEWPORT_MARGIN),
  }
}

// Content can change height while open (switching the roster in the character
// popup): the panel re-clamps as it grows and never shrinks, since a shrinking
// edge could pass under the cursor and close it via mouse-leave.
const minHeight = ref(0)
const contentObserver =
  typeof ResizeObserver === 'undefined'
    ? null
    : new ResizeObserver(() => {
        const el = popupRef.value
        if (!el) return
        minHeight.value = Math.max(minHeight.value, el.offsetHeight)
        reposition()
      })

useOverlay({
  elementRef: popupRef,
  detachedRef: computed(() => props.toggle),
  onClose: () => emit('close'),
  capture: !!props.toggle,
})

// A window resize can lower the height cap below the remembered minimum,
// which outranks it, so the minimum starts over. A resize is driven from the
// window's edge, away from the panel.
const onWindowResize = () => {
  minHeight.value = 0
  reposition()
}

// Over a modal, the page's next control is one the modal covers.
const trapTab = tabTrap(popupRef)

// Focus lands in the panel unless a child (the character palette's search
// box) already took it.
onMounted(() => {
  reposition()
  window.addEventListener('resize', onWindowResize)
  const el = popupRef.value
  if (el) contentObserver?.observe(el)
  if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true })
})
// The keyboard goes back to what opened the popup, unless a press outside
// has already put it somewhere else.
onBeforeUnmount(() => {
  if (!popupRef.value?.contains(document.activeElement)) return
  const held = opener instanceof HTMLElement || opener instanceof SVGElement ? opener : null
  if (held?.isConnected) held.focus({ preventScroll: true })
})
onUnmounted(() => {
  window.removeEventListener('resize', onWindowResize)
  contentObserver?.disconnect()
})
watch(() => [anchor.value, props.centered], reposition)
</script>

<template>
  <div
    ref="popupRef"
    class="selection-popup glass-panel"
    :class="{ 'over-modal': overModal }"
    :style="{ left: `${coords.x}px`, top: `${coords.y}px`, minHeight: `${minHeight}px` }"
    role="dialog"
    :aria-label="label"
    tabindex="-1"
    data-dropdown-boundary
    @keydown="overModal && trapTab($event)"
    @mouseleave="keepOnLeave || emit('close')"
  >
    <slot />
  </div>
</template>

<style scoped>
.selection-popup {
  position: fixed;
  padding: 10px;
  z-index: 1000;
  max-width: var(--selection-popup-max-width, 320px);
  max-height: var(--selection-popup-max-height, 380px);
  outline: none;
  display: flex;
  flex-direction: column;
}

@media (min-width: 769px) {
  .selection-popup {
    max-width: var(--selection-popup-max-width, 420px);
    max-height: var(--selection-popup-max-height, calc(100dvh - 16px));
  }
}

.selection-popup.over-modal {
  z-index: var(--z-dropdown);
}

.selection-popup :deep(::-webkit-scrollbar) {
  width: 4px;
}

.selection-popup :deep(::-webkit-scrollbar-track) {
  background: transparent;
}

.selection-popup :deep(::-webkit-scrollbar-thumb) {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
}

.selection-popup :deep(::-webkit-scrollbar-thumb:hover) {
  background: rgba(255, 255, 255, 0.3);
}
</style>
