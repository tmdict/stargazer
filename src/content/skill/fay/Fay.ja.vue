<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="temp-buff">
        <p>防御バフが届くのは、宝石がヒットした敵の周囲1マス以内にいる味方だけです。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
