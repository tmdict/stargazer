<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Silvina.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>西尔维娜首先检查她的对称格子。如果那里有对手，则选择为目标。</p>
        <RuleSymmetricalTile />
        <p>如果对称格子是空的，西尔维娜会以顺时针螺旋模式搜索离该位置最近的对手：</p>
        <ul>
          <li><strong>第1环：</strong>紧邻的6个格子</li>
          <li><strong>第2环：</strong>距离为2的12个格子</li>
          <li>以此类推...</li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>
          友方（瞄准对手）从右上角顺时针行走，而敌方（瞄准对手）从左下角逆时针行走（180°旋转）。
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          西尔维娜在闪现之前就已选定目标。若她落地时该敌人已无法被选中，她会改为攻击落点附近最近的可选中敌人，伤害和眩晕都作用于实际被攻击的敌人。
        </p>
        <p>仅处于无敌状态的敌人不会被更换。伤害和眩晕是否生效，会在选定目标之后另行判定。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
