<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Aneva.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          On its first cast, Rending Hook goes to the opponent closest to Aneva's symmetrical tile.
          The guillotine she summons when a battle starts picks its target the same way.
        </p>
        <RuleSymmetricalTile />
        <p>
          If the symmetrical tile is empty, Aneva takes the nearest opponent, ring by ring outward
          from that tile:
        </p>
        <ul>
          <li><strong>Ring 1:</strong> 6 tiles immediately adjacent</li>
          <li><strong>Ring 2:</strong> 12 tiles at distance 2</li>
          <li>And so on...</li>
        </ul>
        <p>Within a ring the rearmost opponent comes first, decided by hex ID:</p>
        <ul>
          <li><strong>Ally Team Aneva:</strong> from the highest hex ID down.</li>
          <li><strong>Enemy Team Aneva:</strong> from the lowest hex ID up (180° rotation).</li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
