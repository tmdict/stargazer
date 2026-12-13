<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.zh.vue'
import { gridStyles } from './Peggy.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>
          每名“皇家近卫”会出现在佩吉周围第一个空格上，顺序为：正前方、左前方、右前方、左后方、右后方、正后方（下图中的1至6）。战斗开始时的两名卫兵占据前两个空格。
        </p>
        <p>
          有英雄或障碍物的格子不算空格，因此在前方格子放置友军会让卫兵顺延到下一个格子。当佩吉周围没有空格时，卫兵会按同样的顺序出现在被占据的格子上。出现在障碍物上的卫兵可以从障碍物走到墙的另一侧。
        </p>
        <GridSnippet :grid-style="gridStyles.order" />
      </SkillSnippet>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          佩吉在首次行动时召唤卫兵。在此之后才选择目标的技能可以选中卫兵，例如五月的“疾雨之舞”、那非的“狩猎对象”、波妮的“衰老”或涅尔瓦开场的“溺水”，前提是佩吉一方先行动。西尔维娜的“先发制人”无法标记卫兵，但她的攻击可以被转移到卫兵身上。
        </p>
        <p>
          出现在敌方戈丹身边的卫兵会让他立即释放“巨剑斗魂”，同样仅限佩吉一方先行动时。出现在敌方珀尔修斯正前方的卫兵会让他在开场的“神锋裂地”之前先进行一次普通攻击。
        </p>
        <p>
          卫兵不会获得沙利叶的任务牌，不会被选为安丹德拉的“守护对象”，也不会被标记为卡兹姆的“猎物”。
        </p>
        <p>
          被引到一侧的卫兵会把敌方前排吸引过去，从而保护无需移动即可攻击的友军。针对卫兵的范围攻击仍会命中其附近的友军。
        </p>
        <p>以下站位会让卫兵出现在敌方戈丹身边。每张图对应其中一种站位，数字表示卫兵出现的顺序。</p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.kordanMap1" caption="地图 I" />
          <GridSnippet :grid-style="gridStyles.kordanMap3" caption="地图 III" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile24" caption="地图 IV" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile28" caption="地图 IV" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile8Near" caption="地图 IV" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile8Far" caption="地图 IV" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile21" caption="地图 V" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile16" caption="地图 V" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile18" caption="地图 V" />
        </GridSnippetRow>
        <p>在地图 II、IV 和 V 上，卫兵可能出现在敌方珀尔修斯的正前方。</p>
        <p>
          佩吉前方的格子被友军占据时，卫兵会出现在侧面。如下图所示，在地图 IV
          上，敌方前排（紫色）会去攻击卫兵，从而远离蓝色格子上的友军。
        </p>
        <GridSnippet :grid-style="gridStyles.sideMap4" />
        <p>
          在地图 II
          上，把佩吉放在墙后且周围空间很小的位置，卫兵会翻过墙，更快接近敌人。她周围没有空格时，两名卫兵都会出现在墙上并翻墙，如下方第一张图所示；只有一个空格时，只有一名卫兵会翻墙，如第二张图所示。卫兵可以引出敌方戈丹或珀尔修斯的开场终极技能，或替前排承受格温妮丝或五月的攻击。珀尔修斯的终极技能和都铎的击倒仍可能波及墙后的友军，因此应安排一名能随卫兵推进的英雄，或只在佩吉附近留一名友军。
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.wallMap2" />
          <GridSnippet :grid-style="gridStyles.wallMap2OneFree" />
        </GridSnippetRow>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="summon">
        <p>
          该加成需要同时存活来自3名及以上不同友军的召唤物。戴蒙的守护灵和布莱恩的艾洛娜不计入其中，尽管芙拉贝尔等英雄的效果会将它们视为召唤物。
        </p>
        <p>无法被选为目标的召唤物不会获得该加成。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
