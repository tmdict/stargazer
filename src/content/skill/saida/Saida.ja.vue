<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Saida.data'
</script>

<template>
  <SkillSnippets>
    <template #awakening>
      <SkillSnippet title-key="guide-targeting">
        <p>
          シーダは、自身に隣接するマスから外側へ範囲を広げながら同じチームのユニットを探し、最初に見つかった2体に「心食いの核」を植え付けます。
        </p>
        <ul>
          <li>
            <strong>1周目：</strong
            >隣接する6マス。最も前の横列から最も後ろの横列へ、同じ横列の中では右から左（マス番号が小さい方から）の順に調べます。
          </li>
          <li><strong>2周目：</strong>2マス離れた位置の12マス。順番は1周目と同じです。</li>
          <li>以降も同様です。</li>
        </ul>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.order" />
          <GridSnippet :grid-style="gridStyles.example" />
        </GridSnippetRow>
        <p>
          シーダが敵チームにいる場合は、同じ横列の中での順番が逆になり、マス番号が大きい方から小さい方へ調べます（180°回転）。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
