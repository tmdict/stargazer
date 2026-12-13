<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>
          芙拉贝尔召唤的单位属于召唤物，不算英雄。在战斗超时后按存活英雄数量判定胜负的模式中，它们不计入数量。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
