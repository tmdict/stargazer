<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="energy-battery">
        <p>「迷宮美食家」の料理で追加のSPを回復するのは、マルシルだけです。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
