<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>福尔摩斯在战斗开始前召唤的“投影”视为召唤物。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
