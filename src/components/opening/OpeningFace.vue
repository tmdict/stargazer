<script setup lang="ts">
/* A unit's portrait in the list and on the time line, framed in its side's colour. */

import PortraitImage from '@/components/PortraitImage.vue'
import { Team } from '@/lib/types/team'

defineProps<{ src: string; name: string; team: Team }>()
</script>

<template>
  <span class="opening-face" :class="team === Team.ALLY ? 'ally' : 'enemy'">
    <PortraitImage :src :name />
  </span>
</template>

<style scoped>
.opening-face {
  display: grid;
  flex: none;
  box-sizing: border-box;
  width: 36px;
  height: 36px;
  border: 2px solid;
  border-radius: 50%;
  background: var(--unit-disc);
  overflow: hidden;
  font-size: 0.5rem;
}

.opening-face > :deep(*) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ally {
  border-color: var(--color-ally);
}

.enemy {
  border-color: var(--color-enemy);
}
</style>
