<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Hepler.data'
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet title-key="guide-targeting">
        <p>
          ホープは、自身に隣接するマスにいる同じチームのユニットを探し、より前にいるユニットを優先します。同じ横列に複数いる場合は、左（マス番号が大きい方）にいるユニットを優先します。
        </p>
        <p>
          ホープが敵チームにいる場合は、同じチームのユニットのうちマス番号が小さい方を優先します（180°回転）。
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
