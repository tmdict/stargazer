<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './SherlockHolmes.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>
          Before the battle starts, Sherlock Holmes summons his projection on his symmetrical tile.
          The simulation covers his symmetrical tile plus the six tiles around it.
        </p>
        <RuleSymmetricalTile />
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.fullArea" />
          <GridSnippet :grid-style="gridStyles.edgeArea" />
        </GridSnippetRow>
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
