<script setup lang="ts">
/* A unit's number in the order units act in, on its side's colour: the same on
   the board and in the list. */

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
  width: 21px;
  height: 21px;
  border-radius: 50%;
  color: #fff;
  font-size: 0.72rem;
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
