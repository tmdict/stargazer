<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillRule from '@/components/skill/SkillRule.vue'
import { gridStyles } from './OpeningOrder.data'
</script>

<template>
  <SkillRule name="Opening order">
    <p>
      When a battle starts, units take their first actions one after another: all of the attacking
      team, then all of the defending team, each team from its front tiles to its back tiles.
      Artifacts take effect after the heroes' first actions.
    </p>
    <p>
      The exact order follows the tile numbers: the attacking team from its highest tile number to
      its lowest, then the defending team from its lowest to its highest. The board shows it on Map
      I, with the attacking team at the bottom left.
    </p>
    <GridSnippet :grid-style="gridStyles.order" />
  </SkillRule>
</template>
