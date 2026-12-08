<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Rowan.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          当周围2格内同时有多名友军的能量高于600时，“能量药剂”会优先给位置最靠前的友军，即所在格子ID最高的友军。
        </p>
        <p>当罗万处于敌方阵营时，则优先给较低ID格子上的友军（180°旋转）。</p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
