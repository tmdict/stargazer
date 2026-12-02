<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>셜록 홈즈가 전투 시작 전에 소환하는 투영은 소환물로 취급됩니다.</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
