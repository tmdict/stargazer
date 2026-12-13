<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>
          The units Florabelle summons are summons, not heroes. When a battle runs out of time in a
          mode that decides it by the heroes left standing, they are not counted.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
