<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Ravion.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          盤面は横列で構成されています。15番目の横列（44番マスと45番マス）が敵チームの最も後ろ、1番目の横列（1番マスと2番マス）が味方チームの最も後ろです。
        </p>
        <p>
          同じ横列の中では、敵サイドでは左にあるマス（マス番号が大きい方）ほど「より後ろ」、味方サイドでは右にあるマス（マス番号が小さい方）ほど「より後ろ」として扱われます。
        </p>
        <p>最も後ろにいるユニットは、六角形のマス目上の位置によって次のように決まります。</p>
        <ul>
          <li>
            <strong>味方チームのサリエ：</strong
            >味方サイドを最も後ろの横列から順に、右から左へ（マス番号が小さい方から大きい方へ）調べ、最初に見つかった同じチームのユニット2体を対象にします。
          </li>
          <li>
            <strong>敵チームのサリエ：</strong
            >敵サイドを逆の順番で、左から右へ（マス番号が大きい方から小さい方へ）調べ、最初に見つかった同じチームのユニット2体を対象にします。
          </li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title="非永続バフ（開幕）">
        <p>任務カードは戦闘開始時に配られるため、この効果は「非永続バフ（開幕）」にあたります。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
