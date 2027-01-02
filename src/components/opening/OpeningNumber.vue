<script setup lang="ts">
/* A step's number, on the colour of its unit's side: the same on the board and in
   the list. */

import { Team } from '@/lib/types/team'

defineProps<{ number: number; team: Team }>()
</script>

<template>
  <span class="opening-number" :class="team === Team.ALLY ? 'ally' : 'enemy'">{{ number }}</span>
</template>

<style scoped>
.opening-number {
  display: grid;
  place-items: center;
  flex: none;
  box-sizing: border-box;
  /* Even, and with a whole font size, so that the digits stand in the middle. */
  width: 22px;
  height: 22px;
  border-radius: 50%;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
}

.ally {
  background: var(--color-ally);
}

.enemy {
  background: var(--color-enemy);
}
</style>
