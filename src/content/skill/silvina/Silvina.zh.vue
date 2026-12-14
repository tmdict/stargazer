<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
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
          西尔维娜会落在目标身边的一个空格上：距离她出发位置最远的那一格，因此从她的出发格看，她会落在目标身后。若目标身边没有空格，她会落在再外一环中最远的空格上。下面各图中的金色格子就是她的落点。
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingFrom9" />
          <GridSnippet :grid-style="gridStyles.landingFrom7" />
          <GridSnippet :grid-style="gridStyles.landingFrom6" />
        </GridSnippetRow>
        <p>
          西尔维娜在闪现之前就已选定目标。若她落地时该敌人已无法被选中，她会改为攻击落点附近最近的可选中敌人，伤害和眩晕都作用于实际被攻击的敌人。
        </p>
        <p>仅处于无敌状态的敌人不会被更换。伤害和眩晕是否生效，会在选定目标之后另行判定。</p>
        <p>
          在西尔维娜出手之前生效的控制效果会打断她的“先发制人”，例如战斗开始时梅希拉“魅影狂潮”造成的“痴迷”，或站在目标附近的柳博米尔“觉醒之力”的眩晕。
        </p>
        <p>
          用障碍和友军围住目标，可以干扰她的后续攻击；在“先发制人”之后将她推开或弹开，可以阻止她击败目标。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
