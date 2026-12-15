<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Niru.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>ほかの味方が残っていない場合、ニルは自身を対象にできます。</p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="guide-targeting">
        <p>
          ニルは、自身に隣接するマスから外側へ範囲を広げながら同じチームのユニットを探し、より後ろにいるユニットを優先します。同じ横列に複数いる場合は、左（マス番号が大きい方）にいるユニットを優先します。
        </p>
        <ul>
          <li>
            <strong>1周目：</strong
            >隣接する6マス。最も後ろの横列から最も前の横列へ、左から右（マス番号が大きい方から）の順に調べます。
          </li>
          <li>
            <strong>2周目：</strong
            >2マス離れた位置の12マス。最も後ろの横列から最も前の横列へ、左から右（マス番号が大きい方から）の順に調べます。
          </li>
          <li>以降も同様です。</li>
        </ul>
        <p>
          ニルが敵チームにいる場合は、同じチームのユニットのうちマス番号が小さい方を優先します（180°回転）。
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>
          ニルは、プルーストの幻影やエリア&amp;ライラのライラ（双子のうちピンクの方）のような召喚ユニットや分身も対象にできます。
        </p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="guide-targeting">
        <p>「霊魂吸収」の非永続バフが付与されるのは、シェミーラとダイモンだけです。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
