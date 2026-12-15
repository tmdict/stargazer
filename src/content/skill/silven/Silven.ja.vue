<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.ja.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ja.vue'
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet title-key="interaction">
        <p>
          シューが最初の行動より前に、別々の味方2体から非永続的なステータスバフを受けると、戦闘開始と同時に「光輝の飛剣」を発動できるだけのSPがたまります。シューより後に行動する味方のバフは間に合わず、シューは先に通常攻撃を行います。
        </p>
        <p>
          これは、メイに対するおとり戦術の成否を左右します。おとり戦術とは、戦闘開始直後に英雄1体が必殺技を発動してメイの中断をそちらに使わせ、その後に主力アタッカーの必殺技を通す戦術です。シューをおとりにする場合、バフがシューの最初の行動より後に届くとこの戦術は失敗します。そのため、シューにバフを与える味方は、シューのマスより先に行動するマスに配置してください。
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
