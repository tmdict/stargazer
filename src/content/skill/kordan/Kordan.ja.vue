<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.ja.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ja.vue'
import { gridStyles } from './Kordan.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="temp-buff">
        <p>狩猟場による攻撃力上昇は、狩猟場内にいる味方に付与される非永続バフです。</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          狩猟場には外部から受けるダメージ量と回復量を減らす効果があり、この効果は残響によるダメージにも適用されます。同じ残響の攻撃でも、狩猟場内にいるユニットは、味方・敵を問わず、狩猟場の外にいるユニットより受けるダメージが少なくなります。
        </p>
        <p>
          そのため、敵がダメージを与える残響を使う場合は、味方の英雄が狩猟場内で戦えるように配置しましょう。
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="guide-targeting">
        <p>
          「巨剣の闘魂」は戦闘開始時からSPが満タンのため、1マス以内に敵がいれば、ゴーダンは最初の行動でこのスキルを発動します。どのユニットも行動しないうちから選択不可状態になっている英雄は、対象に選ばれません。自身の最初の行動で無敵状態になる英雄は、ゴーダンが先に行動する場合には対象に選ばれることがあります。
        </p>
        <p>
          マップⅤでは、両サイドのマスが2か所で隣り合っています（下の盤面の金色のマス）。このマスのいずれかに配置したゴーダンは、隣に敵がいれば、戦闘開始と同時に「巨剣の闘魂」を発動します。
        </p>
        <GridSnippet :grid-style="gridStyles.mapV" />
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
