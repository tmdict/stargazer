<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

import GridManager from './GridManager.vue'
import MapEffectTip from './MapEffectTip.vue'
import { provideGridContext } from '@/composables/useGridContext'
import type { GridInfoView } from '@/composables/useGridInfoPrefs'
import { BOARD_SIZE } from '@/lib/layout'
import { type GridContext } from '@/stores/gridContext'

interface Props {
  // The board this grid renders; provided to all descendants.
  context: GridContext
  // Display toggle props
  info: GridInfoView
  showSkills: boolean
  // Map editor props
  isMapEditorMode?: boolean
  // Interaction control
  readonly?: boolean
  // The sheet layout's tap-to-place instead of the desktop popup.
  tapMode?: boolean
  // In a row of boards: the box drops the empty sides of the board's square.
  trimSides?: boolean
  // On a surface that is dark in both looks.
  onDark?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isMapEditorMode: false,
  readonly: false,
})

// `provide` snapshots its argument, but on the Arena this is bound to the *active*
// board, whose instance is swapped when boards are rebuilt (navigating Arena <->
// 5 v 5 runs setGridCount). Forward through a stable proxy so descendants always
// read the live context, never a disposed one. (On 5 v 5 each board's context is
// fixed, so this is transparent.)
const liveContext = new Proxy({} as GridContext, {
  get: (_target, key) => Reflect.get(props.context, key),
  has: (_target, key) => Reflect.has(props.context, key),
})
provideGridContext(liveContext)

// The squash is a transform, which leaves the box at the board's flat height with
// the squashed board floating in empty space. In perspective the box takes the
// squashed height of the band the board draws in (drawnBounds), and the board
// moves up so that band fills it; team view's clip already starts at its top.
// The box always has an explicit height, so switching views eases it along with
// the board's squash and what sits below moves with the board.
const squash = computed(() => {
  if (!props.context.perspective) {
    return { box: { height: `${props.context.viewBoxBounds.height}px` }, board: {} }
  }
  const c = props.context.layout.squash
  const band = props.context.drawnBounds
  const top = props.context.teamView ? 0 : band.y
  return {
    box: { height: `${band.height * c}px` },
    board: { transform: `translateY(${-top * c}px) scaleY(${c})` },
  }
})

// Switching views eases the board, its box and the tokens standing on it together.
// The board's layers ease only under `.switching`, so a team view toggle or a
// resize applies at once; the arrow layers, which take their final shape straight
// away, stay hidden until the board settles. Only the latest switch ends it, as a
// switch made mid-way restarts the board's transition.
const board = ref<HTMLElement>()
const switching = ref(false)
let switchCount = 0
watch(
  () => props.context.perspective,
  async () => {
    const id = ++switchCount
    switching.value = true
    await nextTick()
    await Promise.allSettled((board.value?.getAnimations() ?? []).map((a) => a.finished))
    if (id === switchCount) switching.value = false
  },
)

// When team view is on, the team-view-clip wrapper sits inside the perspective wrapper:
// it crops the grid to only the ally region in unscaled SVG coordinates, while the outer
// scaleY transform continues to apply to the cropped result.
//
// shiftStyle gets explicit full-grid dimensions (the board's box, scaled by the
// breakpoint factor): otherwise, position:absolute shrink-to-fit interacts with the
// `max-width: 100%` on .grid-tiles and shrinks the SVG to the clip width while character
// overlays (positioned in literal pixels from the board's layout) stay at full size,
// producing a hex/character offset mismatch.
const fullGridSize = computed(() => {
  const size = BOARD_SIZE * props.context.hexScale
  return { width: size, height: size }
})

// With trimSides, the square less its empty sides. The trimmed box is as wide as
// the flat board draws in both views, so switching views never moves a row of
// boards: the board sits centered in its square, and the perspective view's
// wider near rows stay within the side pads.
const trimmed = computed(() => {
  if (!props.trimSides) return null
  const full = fullGridSize.value
  const width = props.context.flatWidthInRadii * props.context.layout.size.x
  return { x: (full.width - width) / 2, y: 0, width, height: full.height }
})

// The part of the board's square its box shows, when not all of it. Team view's
// crop stays inside the trimmed box: in perspective a team whose tiles reach
// both sides draws wider than the width the row was fitted to.
const crop = computed(() => {
  const band = trimmed.value
  if (!props.context.teamView) return band
  const view = props.context.viewBoxBounds
  if (!band) return view
  const x = Math.max(view.x, band.x)
  return { ...view, x, width: Math.min(view.x + view.width, band.x + band.width) - x }
})

// Trimmed sides clip across only: in perspective a portrait on the far row
// stands above the square's top.
const clipStyle = computed(() => {
  const b = crop.value
  if (!b) return {}
  return {
    width: `${b.width}px`,
    height: `${b.height}px`,
    ...(props.context.teamView ? { overflow: 'hidden' } : { overflowX: 'clip' }),
    position: 'relative',
  } as const
})

const shiftStyle = computed(() => {
  const b = crop.value
  if (!b) return {}
  const f = fullGridSize.value
  return {
    position: 'absolute',
    top: `${-b.y}px`,
    left: `${-b.x}px`,
    width: `${f.width}px`,
    height: `${f.height}px`,
  } as const
})
</script>

<template>
  <div class="perspective-container" :class="{ switching }" :style="squash.box">
    <div ref="board" class="board" :style="squash.board">
      <div :style="clipStyle">
        <div :style="shiftStyle">
          <GridManager :info :show-skills :is-map-editor-mode :readonly :tap-mode />
        </div>
      </div>
    </div>
    <MapEffectTip :on-dark />
  </div>
</template>

<style scoped>
.perspective-container {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

/* A shrunken board would clip its tiles while the units on them, placed in
   pixels, keep their full-size positions. */
.board {
  flex-shrink: 0;
  transform-origin: top;
}

.switching {
  transition: height var(--transition-perspective);
}

.switching > .board {
  transition: transform var(--transition-perspective);
}
</style>
