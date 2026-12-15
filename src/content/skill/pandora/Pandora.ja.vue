<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Pandora.data'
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
            <strong>味方チームのパンドラ：</strong
            >味方サイドを最も後ろの横列から順に、右から左へ（マス番号が小さい方から大きい方へ）調べ、最初に見つかった同じチームのユニットを対象にします。
          </li>
          <li>
            <strong>敵チームのパンドラ：</strong
            >敵サイドを逆の順番で、左から右へ（マス番号が大きい方から小さい方へ）調べ、最初に見つかった同じチームのユニットを対象にします。
          </li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          パンドラは、戦闘開始時のバフのほとんどが付与されるよりも前に、味方を箱の中に吸い込みます。味方が箱に入る瞬間に付与されるバフ（サリエの任務カードやザルドの「突撃命令」など）は、その味方にも届きます。こうしたバフの持続時間のカウントは味方が箱から出た時点で始まるため、チームのほかの英雄より約2秒遅れて終了します。
        </p>
        <p>
          味方が箱に入る瞬間に敵から付与された効果も、同じく箱から出た時点で持続時間のカウントが始まります。メヒラの「魅了の波」による「虜」状態がその例です。
        </p>
        <p>
          箱の中の味方は、ネルヴァが戦闘開始時に付与する「水難」マークの対象には選ばれますが、ヴィラの「予告状」やボニーの「衰え」の対象には選ばれません。
        </p>
        <p>
          エニエの「動的平衡」は、箱の中にいる英雄も、エニエの味方か敵かを問わず入れ替えの対象に選びますが、その英雄を移動させることはありません。入れ替えのもう一方の英雄は通常どおり移動し、箱の中の英雄は箱に入った時の位置に出てきます。
        </p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="summon">
        <p>パンドラが撃破された後に残る箱は、召喚ユニットとして扱われます。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
