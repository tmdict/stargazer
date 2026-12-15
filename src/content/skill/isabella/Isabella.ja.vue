<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Isabella.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>
          盤面は横列で構成されています。15番目の横列（44番マスと45番マス）が敵チームの最も後ろ、1番目の横列（1番マスと2番マス）が味方チームの最も後ろです。
        </p>
        <p>
          同じ横列の中では、味方サイドでは左にあるマス（マス番号が大きい方）ほど「より前」、敵サイドでは右にあるマス（マス番号が小さい方）ほど「より前」として扱われます。
        </p>
        <p>最も前にいるユニットは、六角形のマス目上の位置によって次のように決まります。</p>
        <ul>
          <li>
            <strong>味方チームのイザベラ：</strong
            >味方サイドを最も前の横列から順に、左から右へ（マス番号が大きい方から小さい方へ）調べ、最初に見つかった同じチームのユニットを対象にします。
          </li>
          <li>
            <strong>敵チームのイザベラ：</strong
            >敵サイドを逆の順番で、右から左へ（マス番号が小さい方から大きい方へ）調べ、最初に見つかった同じチームのユニットを対象にします。
          </li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
