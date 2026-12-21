<script setup lang="ts">
/* A lowest level, as a picker of one writes it: the level as the pill draws
   it, then a plus for "or higher" below the top level. The plus is a shape
   centred on the box, so the system font cannot move it off the digit. */

import UpgradeLevelLabel from './UpgradeLevelLabel.vue'
import { LEVEL_RANGE, type UpgradeKind } from '@/lib/characters/upgradeLevels'

defineProps<{ kind: UpgradeKind; level: number }>()
</script>

<template>
  <span class="upgrade-level-floor">
    <span class="floor-level"><UpgradeLevelLabel :kind :level /></span>
    <svg
      v-if="level < LEVEL_RANGE[kind].max"
      class="floor-plus"
      viewBox="0 0 8 7"
      role="img"
      aria-label="+"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M.5 3.5h7M4 0v7" stroke="currentColor" stroke-width="1.75" />
    </svg>
  </span>
</template>

<style scoped>
.upgrade-level-floor {
  display: inline-flex;
  align-items: center;
}

/* The digit paints about 0.06em below the cap box its label trims it to;
   unlifted, it sits under the plus and off the centre of its box. */
.floor-level {
  display: flex;
  translate: 0 -0.061em;
}

.floor-plus {
  flex: none;
  width: 0.588em;
  height: 0.515em;
}
</style>
