<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Thane.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>列是指从瑟恩所在格子朝对手阵营笔直延伸的一列格子。</p>
        <p>
          瑟恩先与自身所在列（1）最靠后的对手切磋，然后是左列（2），最后是右列（3）。左右以瑟恩面朝对手的方向为准，所以敌方瑟恩的左右相反（180°旋转）。
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
