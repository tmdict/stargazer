<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Hugin.data'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="temp-buff">
        <p>The mechanical sigil's ATK bonus is a temporary buff for the ally standing on it.</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          The sigil's ATK bonus and the Energy from Titan's Aegis also reach an ally who is outside
          the battlefield, for example Damian or Sinbad.
        </p>
        <p>
          Sinbad stands outside the battlefield behind tile 1, and Damian behind tile 2 (1 and 2 on
          the board below, each with a Hugin on the tile in front of it). A Hugin placed on tile 1
          has Sinbad on his sigil, and a Hugin on tile 2 has Damian.
        </p>
        <GridSnippet :grid-style="gridStyles.offField" />
        <p>The ATK bonus is worth little on an ally who deals little of the team's damage.</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
