<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './SherlockHolmes.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>
          Before the battle starts, Sherlock Holmes summons his projection on his symmetrical tile
          (the mirror position across the grid's center). The simulation covers his symmetrical tile
          plus the six tiles around it.
        </p>
        <div style="text-align: center">
          <GridSnippet :grid-style="gridStyles.fullArea" layout="inline" />
          <GridSnippet :grid-style="gridStyles.edgeArea" layout="inline" />
        </div>
      </SkillSnippet>
      <SkillSnippet title-key="summon">
        <p>The projection Sherlock Holmes summons before battle is considered a summon.</p>
      </SkillSnippet>
    </template>
    <template #skill2>
      <SkillSnippet title-key="guide-tile">
        <p>
          The Crime Scene is the area of Case Closed's simulation: his symmetrical tile plus the six
          tiles around it.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
