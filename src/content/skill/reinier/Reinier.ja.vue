<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Reinier.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-tile">
        <p>
          エニエは、対称の位置にある2マスのうち、一方に味方、もう一方に敵がいる組み合わせを探します。
        </p>
        <p>味方と敵の組み合わせが複数ある場合は、次の優先順位で1組を選びます。</p>
        <ul>
          <li>
            <strong>味方チーム（敵を狙う場合）：</strong>隣接マスの優先順位：左下 → 左 → 右下 → 右 →
            左上 → 右上
          </li>
          <li>
            <strong>敵チーム（味方を狙う場合）：</strong>隣接マスの優先順位：右上 → 左上 → 右 → 右下
            → 左 → 左下（180°回転）
          </li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
