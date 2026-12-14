<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.zh.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.zh.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Nara.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>奈拉首先检查她的对称格子。如果那里有对手，则选择为目标。</p>
        <RuleSymmetricalTile />
        <p>如果对称格子是空的，奈拉会以顺时针螺旋模式搜索离该位置最近的对手：</p>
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
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          奈拉确认目标时，处于无敌、霸体或稳定状态的敌人会被跳过，例如开场时处于霸体状态的潘，她会选择下一名可以钩取的敌人。持有沙利叶任务牌的英雄不会被跳过，因为任务牌在战斗开始片刻之后、她已选定目标时才使其进入霸体状态。若保护效果在她选定目标之后才生效，钩取会被取消，也不会转向其他敌人。
        </p>
        <p>
          只有奈拉处于防守方时，开场的霸体状态才会让她跳过该敌人，因为进攻方全员都先于防守方行动。处于进攻方的奈拉仍会跳过在所有单位行动之前就已受到保护的英雄，例如卡兹姆、佐尔娅或达米安。
        </p>
        <p>
          奈拉受到控制时钩取会被取消，例如珀尔修斯的终极技能或西尔维娜的“先发制人”。拥有“觉醒之力”2级时，奈拉释放“铁索勾魂”会进入3秒霸体状态，控制效果无法再取消钩取。
        </p>
        <p>
          其他英雄可以改变被钩取敌人的位置。友方戈丹若在敌人被钩取的路径上释放“巨剑斗魂”，斗猎围场会在钩取途中击退远程敌人，钩取随之中断。被戈丹挑战的敌人不会被击退，因此仍会被钩取过来。友方卢卡可以把敌人带到自己的起始格，友方迪尔格雷的黑洞可以在钩取结束后将其吸入。靠自身技能移动的敌人，例如呼金、辛巴达或波妮，会先被钩取过来，之后才移开。
        </p>
        <p>
          钩取失败后，若障碍或无法移动的友军挡住了她的去路，奈拉可以在4秒冷却结束后再次尝试钩取。下列各图为每张地图上的示例。
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.blockMap1" caption="地图 I" />
          <GridSnippet :grid-style="gridStyles.blockMap2" caption="地图 II" />
          <GridSnippet :grid-style="gridStyles.blockMap3Front" caption="地图 III" />
          <GridSnippet :grid-style="gridStyles.blockMap3Back" caption="地图 III" />
          <GridSnippet :grid-style="gridStyles.blockMap4" caption="地图 IV" />
          <GridSnippet :grid-style="gridStyles.blockMap5" caption="地图 V" />
        </GridSnippetRow>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
