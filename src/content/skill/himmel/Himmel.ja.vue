<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Himmel.data'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="guide-tile">
        <p>
          戦闘開始時、ヒンメルは自身に隣接するマスにいる同じチームのユニットの中から、タンク、メイジ、サポートを1体ずつ選んで「冒険の仲間」を結成します。この3つの職業のうち1つでも隣接するマスにいなければ、「冒険の仲間」は結成されません。
        </p>
        <p>
          どの職業でも、より後ろにいるユニットを優先します。その職業のユニットが同じ横列に複数いる場合は、左（マス番号が大きい方）にいるユニットを優先します。
        </p>
        <p>
          ヒンメルが敵チームにいる場合は、同じチームのユニットのうちマス番号が小さい方を優先します（180°回転）。
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
