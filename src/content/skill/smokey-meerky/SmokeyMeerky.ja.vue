<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          「眠気覚し」の非永続バフは、戦闘開始時に「特製アロマ」が生成するアロマを介して味方に付与されます。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
