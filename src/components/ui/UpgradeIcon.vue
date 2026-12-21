<script setup lang="ts">
/* The paragon crown or the refinement star. Each is drawn at a digit's height:
   on a phone the board panel's pills have no width to spare. The crown's box
   ends at its outer points. It sits a little higher than its box and leaves
   more room before a number than the star does: its weight is in its base and
   its right side is a straight edge, so placed like the star it reads low and
   close. */

import { useI18nStore } from '@/stores/i18n'

defineProps<{
  kind: 'paragon' | 'refinement'
  // A level's number follows, set apart by the room this icon needs.
  beforeLevel?: boolean
  // Below zero: a crystal for a tier under Supreme+, a hollow star for fewer
  // than six stars.
  below?: boolean
}>()

const i18n = useI18nStore()

const SHAPES = {
  paragon: {
    viewBox: '0 0 16.2 16',
    d: 'M0 3.4 L4.5 8.4 L8.1 1 L11.7 8.4 L16.2 3.4 L14.67 15.6 H1.53 Z',
  },
  refinement: {
    viewBox: '0 0 20 20',
    d: 'M10 0.6 L12.94 6.55 L19.51 7.51 L14.76 12.15 L15.88 18.69 L10 15.6 L4.12 18.69 L5.24 12.15 L0.49 7.51 L7.06 6.55 Z',
  },
} as const

// The hollow star's box leaves room for its stroke outside the filled star's.
const BELOW = {
  paragon: { viewBox: '0 0 10 16', d: 'M5 0 L10 8 L5 16 L0 8 Z' },
  refinement: { viewBox: '-1 -1 22 22', d: SHAPES.refinement.d },
} as const
</script>

<template>
  <svg
    class="upgrade-icon"
    :class="[kind, { 'before-level': beforeLevel, below }]"
    :viewBox="(below ? BELOW : SHAPES)[kind].viewBox"
    :fill="below && kind === 'refinement' ? 'none' : 'currentColor'"
    :stroke="below && kind === 'refinement' ? 'currentColor' : undefined"
    :stroke-width="below && kind === 'refinement' ? 2.4 : undefined"
    stroke-linejoin="round"
    role="img"
    :aria-label="i18n.t(`app.${kind}`)"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path :d="(below ? BELOW : SHAPES)[kind].d" />
  </svg>
</template>

<style scoped>
.upgrade-icon {
  flex: none;
  width: auto;
  height: 0.84em;
  overflow: visible;
  vertical-align: -0.07em;
}

.upgrade-icon.paragon {
  height: 0.74em;
  vertical-align: -0.02em;
  translate: 0 -0.03em;
}

.upgrade-icon.before-level {
  margin-right: 0.06em;
}

.upgrade-icon.paragon.before-level {
  margin-right: 0.14em;
}

.upgrade-icon.paragon.below {
  height: 0.84em;
  vertical-align: -0.07em;
  translate: none;
}

.upgrade-icon.paragon.below.before-level {
  margin-right: 0.04em;
}
</style>
