<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Galahad.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>加拉哈德的残影视为召唤物。</p>
      </SkillSnippet>
    </template>
    <template #skill2>
      <SkillSnippet title-key="interaction">
        <p>
          被禁锢的目标失去的生命值属于生命流失，而不是伤害，因此护盾、护甲魔抗和伤害减免都无法降低它。
        </p>
        <p>
          禁锢和生命流失是两个独立的效果。即使目标免疫了禁锢，仍会失去生命值，例如护盾存在期间处于霸体状态的缇洛亚。
        </p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="guide-targeting">
        <p>
          加拉哈德从与她相邻的格子开始搜索队友，并向外扩展，优先选择位置更靠后的角色。当同排有多个友方角色时，加拉哈德会优先选择位置更靠右的角色（较低ID的格子）：
        </p>
        <ul>
          <li>
            <strong>第1环：</strong>紧邻的6个格子，从最后排到最前排，从右到左（较低ID的格子）。
          </li>
          <li>
            <strong>第2环：</strong>距离为2的12个格子，从最后排到最前排，从右到左（较低ID的格子）。
          </li>
          <li>以此类推...</li>
        </ul>
        <p>当加拉哈德处于敌方阵营时，则优先选择较高ID格子上的队友（180°旋转）。</p>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>
          加拉哈德只会选择本体角色为目标，跳过召唤物和分身，例如蝎子的分身或双子的副体（粉色双子）。
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="summon">
        <p>被标记的友方英雄的残影视为召唤物。</p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="interaction">
        <p>
          队伍灵器施加的增益也属于梅林的增益。处于稳定状态时，加拉哈德不会被强制移动，例如不会被奈拉的“铁索勾魂”拉走。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
