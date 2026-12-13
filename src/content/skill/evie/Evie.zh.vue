<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.zh.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.zh.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Evie.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>
          战斗开始时，伊芙会瞄准她的对称格子。目标格子为她的对称格子及其周围的6个格子。即使对称格子被阻挡，伊芙仍会进行侦查。
        </p>
        <RuleSymmetricalTile />
        <div style="text-align: center">
          <GridSnippet :grid-style="gridStyles.enemyTarget1" layout="inline" />
          <GridSnippet :grid-style="gridStyles.enemyTarget2" layout="inline" />
        </div>
        <p>
          这些格子之后，伊芙会按距离对称格子从近到远的顺序，依次收集其余敌人的情报。距离相同时，优先选择格子ID最小的敌人。
        </p>
        <p>敌方伊芙则优先选择格子ID最大的敌人（180°旋转）。</p>
        <p>
          下面两张图分别标出了位于9号格的伊芙和位于37号格的敌方伊芙的顺序。标为1的格子会被同时收集情报，棋盘外的数字表示场外的位置。
        </p>
        <div style="text-align: center">
          <GridSnippet :grid-style="gridStyles.orderAlly" layout="inline" />
          <GridSnippet :grid-style="gridStyles.orderEnemy" layout="inline" />
        </div>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          伊芙的瞬移与瑟恩开场的闪现按双方的行动顺序进行。若伊芙一方先行动，她会先瞬移，敌方瑟恩则落在她的新位置附近；若瑟恩一方先行动，他会在伊芙瞬移之前落在她的起始位置附近。
        </p>
        <p>
          沙利叶在伊芙瞬移之前就已选定“奉命行事”的友军，因此伊芙也可能被选中，布阵时需注意她的起始位置。
        </p>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
    <template #skill3>
      <SkillSnippet title-key="guide-targeting">
        <p>战斗开始时，伊芙的羽毛笔会跟随最靠后的友军（即布阵中最靠后的队友），不包括伊芙自己。</p>
        <p>最靠后根据格子ID确定：</p>
        <ul>
          <li><strong>友方伊芙：</strong>格子ID最小的友军。</li>
          <li><strong>敌方伊芙：</strong>格子ID最大的友军（180°旋转）。</li>
        </ul>
        <p>瞄准箭头仅显示初始目标，随着战斗进行，羽毛笔之后会转移到累计输出最高的友军身上。</p>
        <GridSnippet :grid-style="gridStyles.allyTarget" />
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          羽毛笔的攻击力加成在伊芙首次行动时立即生效。因此它可以触发友军在战斗开始时对增益作出反应的技能，例如休的“授勋仪式”，前提是伊芙先于该友军行动。
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
