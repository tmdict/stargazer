<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillRule from '@/components/skill/SkillRule.vue'
import { gridStyles } from './OpeningOrder.data'
</script>

<template>
  <SkillRule name="戦闘開始時の行動順">
    <p>
      戦闘開始時、ユニットは1体ずつ順番に最初の行動をとります。まず攻撃側の全ユニットが行動し、続いて防衛側の全ユニットが行動します。どちらのチームも、前方のマスにいるユニットから後方のマスにいるユニットへと順に行動します。残響と霊器の効果は、すべての英雄が最初の行動を終えた後に発動します。
    </p>
    <p>
      正確な順番はマス番号で決まります。攻撃側はマス番号の大きい順に、続いて防衛側はマス番号の小さい順に行動します。下の盤面は、攻撃側を左下に置いたマップⅠでの行動順を示しています。
    </p>
    <GridSnippet :grid-style="gridStyles.order" />
  </SkillRule>
</template>
