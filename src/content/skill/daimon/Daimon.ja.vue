<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Daimon.data'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="guide-targeting">
        <p>
          ダイモンは、自身のすぐ後ろのマスにいる同じチームのユニットを探します。同じ横列に複数いる場合は、左（マス番号が大きい方）にいるユニットを優先します。
        </p>
        <p>
          ダイモンが敵チームにいる場合は、同じチームのユニットのうちマス番号が小さい方を優先します（180°回転）。
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>
          戦闘開始時、ダイモンが「生命変換」で最初のシールドを獲得すると、契約を結んだ「仲間」は「仲間の契約」の非永続バフを受けます。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
