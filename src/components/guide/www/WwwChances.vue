<script setup lang="ts">
/* Each team's chance either side of a bar split at Team A's, Team A on the
   left: a game's in its result, and the match's, which can end in a draw. */

import WwwChanceBar from './WwwChanceBar.vue'
import { slPercent } from '@/components/guide/sl/useSlNames'

const { chance, draw = 0 } = defineProps<{
  // Team A's.
  chance: number
  draw?: number
}>()
</script>

<template>
  <div class="www-chances">
    <span class="www-pct a">{{ slPercent(chance) }}</span>
    <WwwChanceBar :chance :draw />
    <span class="www-pct b">{{ slPercent(1 - chance - draw) }}</span>
  </div>
</template>

<style scoped>
.www-chances {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
}

.www-pct {
  font-size: 26px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.a {
  color: var(--unit-frame-ally);
}

.b {
  color: var(--unit-frame-enemy);
}
</style>
