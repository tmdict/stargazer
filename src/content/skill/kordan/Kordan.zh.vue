<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.zh.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.zh.vue'
import { gridStyles } from './Kordan.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="temp-buff">
        <p>“斗猎围场”为围场内友军提供的攻击力加成属于非永久增益。</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          “斗猎围场”对来自外部的伤害和治疗的降低同样适用于神器伤害：同一次神器攻击，围场内的角色（无论敌我）受到的伤害低于围场外的角色。
        </p>
        <p>因此面对敌方的伤害类神器时，布阵应尽量让己方英雄在围场内作战。</p>
      </SkillSnippet>
      <SkillSnippet title-key="guide-targeting">
        <p>
          “巨剑斗魂”开场即拥有满能量，因此只要1格内有敌人，戈丹就会在首次行动时释放。在所有单位行动之前就已无法被选中的英雄不会被选为目标；在自身首次行动时才进入无敌状态的英雄，若戈丹先行动，仍可被选中。
        </p>
        <p>
          在地图 V
          上，双方的格子相邻：18号格对着25号格，21号格对着28号格。站在其中一格并与敌人相邻的戈丹会在战斗开始时立即释放“巨剑斗魂”。
        </p>
        <GridSnippet :grid-style="gridStyles.mapV" />
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
