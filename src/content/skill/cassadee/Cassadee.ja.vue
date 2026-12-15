<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Cassadee.data'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="guide-targeting">
        <p>
          カスティーは、自身に隣接するマスから外側へ範囲を広げながら同じチームのユニットを探し、より後ろにいるユニットを優先します。同じ横列に複数いる場合は、右（マス番号が小さい方）にいるユニットを優先します。
        </p>
        <ul>
          <li>
            <strong>1周目：</strong
            >隣接する6マス。最も後ろの横列から最も前の横列へ、右から左（マス番号が小さい方から）の順に調べます。
          </li>
          <li>
            <strong>2周目：</strong
            >2マス離れた位置の12マス。最も後ろの横列から最も前の横列へ、右から左（マス番号が小さい方から）の順に調べます。
          </li>
          <li>以降も同様です。</li>
        </ul>
        <p>
          カスティーが敵チームにいる場合は、同じチームのユニットのうちマス番号が大きい方を優先します（180°回転）。
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
