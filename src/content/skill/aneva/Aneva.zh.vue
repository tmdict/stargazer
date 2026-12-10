<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Aneva.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          “链刺破军”首次释放时，会选择最接近恩妮瑞尔对称格子的对手。战斗开始时召唤的“处刑台”也按同样的方式选择目标。
        </p>
        <RuleSymmetricalTile />
        <p>如果对称格子是空的，恩妮瑞尔会从该位置一环一环向外寻找最近的对手：</p>
        <ul>
          <li><strong>第1环：</strong>紧邻的6个格子</li>
          <li><strong>第2环：</strong>距离为2的12个格子</li>
          <li>以此类推...</li>
        </ul>
        <p>同一环内，最靠后的对手优先，根据格子ID确定：</p>
        <ul>
          <li><strong>友方恩妮瑞尔：</strong>按格子ID从大到小的顺序。</li>
          <li><strong>敌方恩妮瑞尔：</strong>按格子ID从小到大的顺序（180°旋转）。</li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
