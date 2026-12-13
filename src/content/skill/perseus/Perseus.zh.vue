<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Perseus.data'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="temp-buff">
        <p>“丰饶之地”为其中的友军提供的攻击力和护甲魔抗加成属于非永久增益。</p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="temp-buff" body-key="temp-buff-definition">
        <p>要触发“神光庇佑”3级的效果，来自两名不同友军的增益必须同时存在。</p>
      </SkillSnippet>
    </template>
    <template #ultimate>
      <SkillSnippet title-key="interaction">
        <p>
          战斗开始时，若珀尔修斯面前格有敌人，即使能量足以立刻释放终极技能，他也会先进行一次普通攻击。战斗开始时被召唤到该格的单位（例如佩吉的士兵）也算在内。
        </p>
        <p>
          在地图 V
          上，双方的格子相邻：18号格对着25号格，21号格对着28号格。站在其中一格的珀尔修斯正前方可以放置敌人。
        </p>
        <GridSnippet :grid-style="gridStyles.mapV" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
