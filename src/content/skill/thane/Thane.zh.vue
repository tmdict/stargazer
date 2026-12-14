<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.zh.vue'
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
      <SkillSnippet title-key="guide-targeting-detail" collapsed>
        <p>
          切磋对象在战斗开始时根据敌方英雄当时的位置确定。没有敌方英雄的列会被跳过。切磋对象即使移动或进入不可被选中状态，仍然是瑟恩的切磋对象，其他英雄不会顶替。
        </p>
        <p>
          瑟恩会落在切磋对象身边、距离自己当前位置格数最少的空格上。若有多个空格距离相同，他会按一个固定的方向顺序在对象周围选取第一个。这个顺序在战场上对双方都相同，不会随他所在的一方而旋转。因此，对象在他左侧时的顺序，也不是对象在他右侧时顺序的镜像。下面前三张图是友方的瑟恩，后三张图是敌方的瑟恩。若对象周围的格子都被占据，他仍会落在其中最近的一格。
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingOwn" caption="自身所在列" />
          <GridSnippet :grid-style="gridStyles.landingLeft" caption="左列" />
          <GridSnippet :grid-style="gridStyles.landingRight" caption="右列" />
        </GridSnippetRow>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingEnemyOwn" caption="自身所在列" />
          <GridSnippet :grid-style="gridStyles.landingEnemyLeft" caption="左列" />
          <GridSnippet :grid-style="gridStyles.landingEnemyRight" caption="右列" />
        </GridSnippetRow>
      </SkillSnippet>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          切磋期间，对方无法释放开场技能，例如西尔维娜的“先发制人”或奈拉的“铁索勾魂”。该技能会在切磋结束后释放，而不是失效：萨忒娜和波妮的开场技能同样会延后。处于霸体或无敌状态的对象不受此限制。
        </p>
        <p>
          瑟恩到达时已经在释放中的技能不会被打断。身边有敌人的戈丹会在首次行动时释放“巨剑斗魂”，早于瑟恩的闪现。
        </p>
        <p>
          瑟恩的闪现和伊芙的开场传送按双方队伍的行动顺序进行。若瑟恩一方先行动，他会落在伊芙的起始位置附近，否则落在她传送后的位置附近。瑟恩在首次行动时、闪现之前就进入霸体状态，因此当他先于奈拉行动时，奈拉的“铁索勾魂”会跳过他。
        </p>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
