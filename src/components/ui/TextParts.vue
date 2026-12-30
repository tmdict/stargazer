<script setup lang="ts">
/* A line in parts: a link where a part names a page or something a popup opens
   on, bold where it is marked, bold in a side's colour where it names a unit of
   that side. */

import { useInspect } from '@/composables/useInspect'
import { Team } from '@/lib/types/team'
import type { TextPart } from '@/utils/interpolate'

defineProps<{ parts: readonly TextPart[] }>()

const { inspect } = useInspect()
</script>

<template>
  <template v-for="(part, i) in parts" :key="i"
    ><RouterLink v-if="part.to" :to="part.to">{{ part.text }}</RouterLink
    ><button v-else-if="part.inspect" type="button" class="opens" @click="inspect(part.inspect)">
      {{ part.text }}</button
    ><strong
      v-else-if="part.team !== undefined"
      :class="part.team === Team.ALLY ? 'ally' : 'enemy'"
      >{{ part.text }}</strong
    ><strong v-else-if="part.marked">{{ part.text }}</strong
    ><template v-else>{{ part.text }}</template></template
  >
</template>

<style scoped>
.opens {
  position: relative;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
  text-underline-offset: 2px;
  cursor: pointer;
}

@media (hover: hover) {
  .opens:hover {
    color: var(--color-text-primary);
  }
}

.ally {
  color: var(--unit-frame-ally);
}

.enemy {
  color: var(--unit-frame-enemy);
}
</style>
