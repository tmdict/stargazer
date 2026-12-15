<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ja.vue'
import { gridStyles } from './Thane.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>縦列とは、セインのいるマスから相手サイドへ向かってまっすぐ並ぶマスの列のことです。</p>
        <p>
          セインは、自身の縦列（1）、左隣の縦列（2）、右隣の縦列（3）の順に、各列で最も後ろにいる相手と手合わせをします。左右は、セインが相手サイドを向いた状態での左右です。そのため、敵チームのセインでは左右が入れ替わります（180°回転）。
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
      <SkillSnippet title-key="guide-targeting-detail" collapsed>
        <p>
          手合わせの相手は、戦闘開始時に、その時点で敵英雄がいる位置をもとに決まります。敵英雄がいない縦列は飛ばされます。相手が移動したり選択不可状態になったりしても、手合わせの相手は変わらず、ほかの英雄が代わりになることはありません。
        </p>
        <p>
          セインは、相手に隣接する空きマスのうち、自身のいる位置からのマス数が最も少ないマスに着地します。距離が同じマスが複数ある場合は、相手の周囲の方向ごとに決まっている一定の順番に従い、順番が最も早いマスを選びます。この順番はフィールド上でどちらのチームでも同じで、セインのサイドに合わせて回転することはありません。相手が左にいる場合の順番が、右にいる場合の順番を左右反転したものにならないのも、そのためです。下の盤面のうち、最初の3つは味方チームのセイン、残りの3つは敵チームのセインの場合です。相手の周囲のマスがすべて埋まっている場合でも、そのうち最も近いマスに着地します。
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingOwn" caption="自身の縦列" />
          <GridSnippet :grid-style="gridStyles.landingLeft" caption="左隣の縦列" />
          <GridSnippet :grid-style="gridStyles.landingRight" caption="右隣の縦列" />
        </GridSnippetRow>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingEnemyOwn" caption="自身の縦列" />
          <GridSnippet :grid-style="gridStyles.landingEnemyLeft" caption="左隣の縦列" />
          <GridSnippet :grid-style="gridStyles.landingEnemyRight" caption="右隣の縦列" />
        </GridSnippetRow>
      </SkillSnippet>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          手合わせ中、相手は戦闘開始時のスキルを発動できません。シルヴィナの「イニシアチブ」やナーラの「クルーエルチェイン」がその例です。そのスキルは失われるわけではなく、手合わせが終わった後に発動します。サテラとボニーの戦闘開始時のスキルも、同じように遅れて発動します。スーパーアーマー状態または無敵状態の相手は、この制限を受けません。
        </p>
        <p>
          セインが着地した時点ですでに発動中のスキルは、止められません。敵に隣接しているゴーダンは、セインが瞬間移動するより前に、最初の行動で「巨剣の闘魂」を発動します。
        </p>
        <p>
          戦闘開始時にセインとイフリーのどちらが先に瞬間移動するかは、両チームの行動順で決まります。セインのチームが先に行動する場合、セインはイフリーの初期位置の周囲に着地し、そうでない場合は移動後の位置の周囲に着地します。セインは瞬間移動より前、最初の行動でスーパーアーマー状態になります。そのため、セインがナーラより先に行動する場合、ナーラの「クルーエルチェイン」はセインを対象に選びません。
        </p>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
