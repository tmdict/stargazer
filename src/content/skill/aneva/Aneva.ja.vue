<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Aneva.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          「刺し穿つチェーンソー」は、初めて発動する時、ウェニエルの対称マスに最も近い相手を対象にします。戦闘開始時に召喚する「処刑台」も、同じ方法で対象を選びます。
        </p>
        <RuleSymmetricalTile />
        <p>
          対称マスに誰もいない場合は、そのマスから外側へ1周ずつ範囲を広げ、最も近い相手を対象にします。
        </p>
        <ul>
          <li><strong>1周目：</strong>隣接する6マス</li>
          <li><strong>2周目：</strong>2マス離れた位置の12マス</li>
          <li>以降も同様です。</li>
        </ul>
        <p>同じ周の中では最も後ろにいる相手が優先され、その順番はマス番号で決まります。</p>
        <ul>
          <li><strong>味方チームのウェニエル：</strong>マス番号が大きい方から順に選びます。</li>
          <li>
            <strong>敵チームのウェニエル：</strong>マス番号が小さい方から順に選びます（180°回転）。
          </li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
