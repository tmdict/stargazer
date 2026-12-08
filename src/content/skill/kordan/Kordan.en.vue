<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="temp-buff">
        <p>The hunting circle's ATK bonus is a temporary buff for allies standing inside it.</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          The hunting circle's reduction to damage and healing from outside also covers artifact
          damage: from the same artifact hit, a unit inside the circle, on either team, takes less
          damage than one outside it.
        </p>
        <p>
          So against an enemy's damage artifact, position your team so that your heroes fight inside
          the circle.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
