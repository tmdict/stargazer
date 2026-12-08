<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Rowan.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          When several allies within 2 tiles are above 600 Energy at the same moment, the energy
          potion goes to the one furthest forward: the ally on the highest hex ID.
        </p>
        <p>When on enemy team, the ally on the lowest hex ID drinks it first (180° rotation).</p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
