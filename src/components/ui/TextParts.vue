<script setup lang="ts">
/* A line in parts: a link where a part names a page, bold where it is marked,
   bold in a side's colour where it names a unit of that side. */

import { Team } from '@/lib/types/team'
import type { TextPart } from '@/utils/interpolate'

defineProps<{ parts: readonly TextPart[] }>()
</script>

<template>
  <template v-for="(part, i) in parts" :key="i"
    ><RouterLink v-if="part.to" :to="part.to">{{ part.text }}</RouterLink
    ><strong
      v-else-if="part.team !== undefined"
      :class="part.team === Team.ALLY ? 'ally' : 'enemy'"
      >{{ part.text }}</strong
    ><strong v-else-if="part.marked">{{ part.text }}</strong
    ><template v-else>{{ part.text }}</template></template
  >
</template>

<style scoped>
.ally {
  color: var(--unit-frame-ally);
}

.enemy {
  color: var(--unit-frame-enemy);
}
</style>
