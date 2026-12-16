<script setup lang="ts">
/* The row of team boards. Above the narrow layouts the boards are sized so a row
   of them fits the row's room, and four or more split into rows unless they all
   fit in one row or the Wrap toggle is off (fitBoardsRow); a row too wide for
   its room scrolls sideways. The narrow layouts' single row is the stylesheet's
   own, so the pre-rendered page, built without a window, already has it on a
   phone. Callers slot in the boards (editable GridBoard on the Teams page,
   read-only GridContainer on the share view). `.boards-track` is the
   image-export capture root (see TeamsView's boardCapture). */

import { computed, ref } from 'vue'

import { useBoardsRowFit } from '@/composables/useBoardsRowFit'
import { useGrids } from '@/stores/grids'
import type { Breakpoint } from '@/utils/breakpoints'

const { wrap, breakpoint, column } = defineProps<{
  wrap: boolean
  breakpoint: Breakpoint
  // An ancestor that bounds the row, for a caller whose own width follows the
  // boards (useBoardsRowFit).
  column?: HTMLElement
}>()

const grids = useGrids()
const row = ref<HTMLElement>()
const track = ref<HTMLElement>()
const fit = useBoardsRowFit(
  { row, track, column: () => column },
  () => wrap,
  () => breakpoint,
)

// How many boards stand in a last row that isn't full. The row is centered by
// moving its boards right by half the slots it leaves empty (--empty-slots).
const lastRow = computed(() => grids.contexts.length % fit.value.columns)
</script>

<template>
  <div ref="row" class="boards">
    <div
      ref="track"
      class="boards-track"
      :class="{ [`last-row-${lastRow}`]: lastRow > 0 }"
      :style="{ '--columns': fit.columns, '--empty-slots': fit.columns - lastRow }"
    >
      <slot />
    </div>
  </div>
</template>

<style scoped>
/* `safe center` centers the track when it fits without making the first board's
   start unreachable once it overflows. */
.boards {
  display: flex;
  overflow-x: auto;
  /* A trackpad swipe past the row's end stays in the row instead of triggering
     the browser's back/forward gesture. */
  overscroll-behavior-x: contain;
  justify-content: safe center;
  margin-top: var(--spacing-lg);
  padding: 4px 0 var(--spacing-md);
}

@media (max-width: 768px) {
  .boards {
    padding-left: var(--board-gutter);
    padding-right: var(--board-gutter);
  }
}

.boards-track {
  display: grid;
  grid-template-columns: repeat(var(--columns), max-content);
  gap: var(--spacing-md);
  flex: 0 0 auto;
}

/* The boards are slotted in by the caller (parent scope), so :slotted targets
   them; a bare :nth-last-child would miss them under scoped CSS. */
.boards-track.last-row-1 > :slotted(:last-child),
.boards-track.last-row-2 > :slotted(:nth-last-child(-n + 2)) {
  transform: translateX(calc(var(--empty-slots) * (100% + var(--spacing-md)) / 2));
}

@media (max-width: 768px) {
  .boards-track {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: max-content;
  }

  .boards-track.last-row-1 > :slotted(:last-child),
  .boards-track.last-row-2 > :slotted(:nth-last-child(-n + 2)) {
    transform: none;
  }
}
</style>
