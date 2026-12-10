<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="temp-buff">
        <p>
          “亡血恩赐”的“鲜血渴望”属于非永久增益。不过，拥有“引血为奉”时，“鲜血渴望”会持续到战斗结束，不再视为非永久增益。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
