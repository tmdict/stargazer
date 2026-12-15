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
        <p>
          豊穣の地による攻撃力と物理・魔法防御の上昇は、その上にいる味方に付与される非永続バフです。
        </p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="temp-buff" body-key="temp-buff-definition">
        <p>
          「神光の加護」Lv.3の効果を発動するには、異なる2体の味方によるバフを同時に受けている必要があります。
        </p>
      </SkillSnippet>
    </template>
    <template #ultimate>
      <SkillSnippet title-key="interaction">
        <p>
          戦闘開始時にペルセウスの前方1マスに敵がいると、すぐに必殺技を発動できるだけのSPがあっても、必殺技の前に通常攻撃を1回行います。ペギーの「王家の衛兵」のように、戦闘開始時にそのマスへ召喚されたユニットも含まれます。
        </p>
        <p>
          マップⅤでは、両サイドのマスが2か所で隣り合っています（下の盤面の金色のマス）。このマスのいずれかにペルセウスを配置すると、その前方1マスに敵が立つことがあります。
        </p>
        <GridSnippet :grid-style="gridStyles.mapV" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
