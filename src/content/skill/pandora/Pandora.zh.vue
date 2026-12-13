<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Pandora.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          网格由多个横排组成，第15排（格子44、45）为敌方队伍的最后一排，第1排（格子1、2）为友方队伍的最后一排。
        </p>
        <p>
          同一排内，靠左侧（ID较大）的格子在友方一侧视为"更靠前"，靠右侧（ID较小）的格子在敌方一侧视为"更靠前"。
        </p>
        <p>最靠后的角色根据其在战场上的位置确定：</p>
        <ul>
          <li>
            <strong>友方潘多拉：</strong
            >从最后排开始扫描友方位置，从右到左（最低格子ID到最高），瞄准找到的第一个队友。
          </li>
          <li>
            <strong>敌方潘多拉：</strong
            >以相反顺序扫描敌方位置，从左到右（最高格子ID到最低），瞄准找到的第一个队友。
          </li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          潘多拉把友军收入魔盒的时机早于战斗开始时的大多数增益。在友军进入魔盒的瞬间施加的增益仍会生效，例如沙利叶的任务牌或赞东的“冲锋号令”。这类增益从友军离开魔盒时才开始计时，因此会比其他队友的同一增益晚约2秒结束。
        </p>
        <p>
          在友军进入魔盒的瞬间由敌人施加的效果，同样从其离开魔盒时才开始计时，例如梅希拉“魅影狂潮”的“痴迷”状态。
        </p>
        <p>魔盒中的友军仍会被涅尔瓦开场的“溺水”选中，但不会被维拉的“预告”或波妮的“衰老”选中。</p>
        <p>
          雷内亚的“动态平衡”仍会选中魔盒中的英雄（无论是互换中的友军一方还是敌军一方），但不会移动该英雄。互换的另一名英雄照常被移动，魔盒中的英雄则在进入魔盒的位置出来。
        </p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="summon">
        <p>潘多拉被击败后留在场上的魔盒算作召唤物。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
