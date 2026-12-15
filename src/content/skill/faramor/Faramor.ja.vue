<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Faramor.data'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="guide-targeting">
        <p>
          フェルガルドは、自身に隣接するマスにいる同じチームのユニットを探し、より後ろにいるユニットを優先します。同じ横列に複数いる場合は、右（マス番号が小さい方）にいるユニットを優先します。
        </p>
        <p>
          フェルガルドが敵チームにいる場合は、同じチームのユニットのうちマス番号が大きい方を優先します（180°回転）。
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
