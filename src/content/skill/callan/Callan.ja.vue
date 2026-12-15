<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Callan.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-tile">
        <p>
          シールドの効果が及ぶ周囲2マスの範囲は、ゴーランに隣接する6マス（下の盤面の1）と、その外側を囲む1周分のマス（下の盤面の2）です。シールドが存在している間、これらのマスにいる味方が受けるダメージの半分を、シールドが代わりに受けます。
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
