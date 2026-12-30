<script setup lang="ts">
/* A line in parts: a link where a part names a page, which a plain press shows
   in a popup where the part says so, bold where it is marked, bold in a side's
   colour where it names a unit of that side. */

import { useInspect } from '@/composables/useInspect'
import { Team } from '@/lib/types/team'
import type { TextPart } from '@/utils/interpolate'
import { answerLink } from '@/utils/linkClicks'

defineProps<{ parts: readonly TextPart[] }>()

const { inspect } = useInspect()
</script>

<template>
  <template v-for="(part, i) in parts" :key="i"
    ><a
      v-if="part.inspect"
      :href="part.to"
      class="opens"
      @click="answerLink($event, () => inspect(part.inspect!))"
      >{{ part.text }}</a
    ><RouterLink v-else-if="part.to" :to="part.to">{{ part.text }}</RouterLink
    ><strong
      v-else-if="part.team !== undefined"
      :class="part.team === Team.ALLY ? 'ally' : 'enemy'"
      >{{ part.text }}</strong
    ><strong v-else-if="part.marked">{{ part.text }}</strong
    ><template v-else>{{ part.text }}</template></template
  >
</template>

<style scoped>
/* Above a button that lies over its whole row. */
.opens {
  position: relative;
  color: inherit;
  font-weight: inherit;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
  text-underline-offset: 2px;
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
