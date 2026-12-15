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
          周囲2マス以内に、SPが600より高い味方が同時に複数いる場合、「SPポーション」は最も前にいる味方、つまりマス番号が最も大きい味方が飲みます。
        </p>
        <p>ロワンが敵チームにいる場合は、マス番号が最も小さい味方が先に飲みます（180°回転）。</p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
