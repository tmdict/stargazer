<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Thane.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>A column is the straight line of tiles from Thane's tile toward the opposing side.</p>
        <p>
          Thane duels the rearmost opponent in his own column (1), then in the column to his left
          (2), then in the column to his right (3). Left and right are as Thane faces the opposing
          side, so they swap for Thane on the enemy team (180° rotation).
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
