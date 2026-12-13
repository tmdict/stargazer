<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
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
      <SkillSnippet title-key="interaction">
        <p>
          奈拉确认目标时，处于无敌、霸体或稳定状态的敌人会被跳过，例如开场时处于霸体状态的潘，或持有沙利叶任务牌的英雄，她会选择下一名可以钩取的敌人。若保护效果在她选定目标之后才生效，钩取会被取消，也不会转向其他敌人。
        </p>
        <p>
          奈拉受到控制时钩取会被取消，例如珀尔修斯的终极技能或西尔维娜的“先发制人”。拥有“觉醒之力”2级时，奈拉释放“铁索勾魂”会进入3秒霸体状态，控制效果无法再取消钩取。
        </p>
        <p>
          其他英雄可以改变被钩取敌人的位置。友方戈丹若在敌人被钩取的路径上释放“巨剑斗魂”，斗猎围场会击退远程敌人，钩取随之中断。友方卢卡可以把敌人带到自己的起始格，友方迪尔格雷的黑洞可以将其吸入。呼金被钩取后会弹回自己原来的位置。开战6秒后退到后方的辛巴达，以及每10秒化为黑雾的波妮，都可以躲开钩取。
        </p>
        <p>
          钩取失败后，若障碍或无法移动的友军挡住了她的去路，奈拉可以在4秒冷却结束后再次尝试钩取。下列各图依次为地图
          I 至地图 V 的示例，其中地图 III 有两种。
        </p>
        <div style="text-align: center">
          <GridSnippet :grid-style="gridStyles.blockMap1" layout="inline" />
          <GridSnippet :grid-style="gridStyles.blockMap2" layout="inline" />
          <GridSnippet :grid-style="gridStyles.blockMap3Front" layout="inline" />
          <GridSnippet :grid-style="gridStyles.blockMap3Back" layout="inline" />
          <GridSnippet :grid-style="gridStyles.blockMap4" layout="inline" />
          <GridSnippet :grid-style="gridStyles.blockMap5" layout="inline" />
        </div>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
