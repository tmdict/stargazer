<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #awakening>
      <SkillSnippet title-key="energy-battery">
        <p>
          追加でSPを回復できるのはガブモンだけで、ガブモンがウォーグレイモンより後方に配置されている必要があります。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
