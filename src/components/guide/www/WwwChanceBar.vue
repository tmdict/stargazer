<script setup lang="ts">
/* A bar split at Team A's chance, Team A's part on the left, with a draw's
   share between the teams' parts. */

const { draw = 0 } = defineProps<{
  // Team A's.
  chance: number
  draw?: number
}>()
</script>

<template>
  <span class="www-chance-bar" aria-hidden="true"
    ><i :style="{ width: `${chance * 100}%` }" /><i
      v-if="draw"
      class="draw"
      :style="{ width: `${draw * 100}%` }"
  /></span>
</template>

<style scoped>
.www-chance-bar {
  display: flex;
  height: 4px;
  overflow: hidden;
  border-radius: 2px;
  background: var(--unit-frame-enemy);
}

.www-chance-bar > i {
  flex: none;
  background: var(--unit-frame-ally);
}

.www-chance-bar > .draw {
  background: var(--color-text-secondary);
}
</style>
