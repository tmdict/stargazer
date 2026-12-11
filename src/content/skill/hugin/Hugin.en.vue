<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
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
        <p>The ATK bonus is worth little on an ally who deals little of the team's damage.</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
