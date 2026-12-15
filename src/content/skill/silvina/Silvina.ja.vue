<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Silvina.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          シルヴィナはまず自身の対称マスを確認します。そこに相手がいれば、その相手が対象になります。
        </p>
        <RuleSymmetricalTile />
        <p>
          対称マスに誰もいない場合は、そのマスを起点に時計回りの渦巻き状に範囲を広げながら、最も近い相手を探します。
        </p>
        <ul>
          <li><strong>1周目：</strong>隣接する6マス</li>
          <li><strong>2周目：</strong>2マス離れた位置の12マス</li>
          <li>以降も同様です。</li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>
          相手を狙う場合、味方チームのシルヴィナは右上から時計回りに、敵チームのシルヴィナは左下から反時計回りに探します（180°回転）。
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          シルヴィナは、対象に隣接する空きマスのうち、自身の初期位置から最も遠いマスに着地します。そのため、初期位置のマスから見ると、対象の背後に立つことになります。対象に隣接する空きマスがない場合は、もう1周外側にある空きマスのうち最も遠いマスに着地します。下の各盤面の金色のマスが着地位置です。
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingFrom9" />
          <GridSnippet :grid-style="gridStyles.landingFrom7" />
          <GridSnippet :grid-style="gridStyles.landingFrom6" />
        </GridSnippetRow>
        <p>
          対象は、シルヴィナが瞬間移動する前に決まります。着地した時点でその敵が選択不可状態になっていた場合は、代わりに、着地したマスから最も近い選択可能な敵を攻撃します。ダメージとスタンの対象も、実際に攻撃した敵になります。
        </p>
        <p>
          無敵状態になっているだけの敵は、対象のまま変わりません。その場合にダメージとスタンが適用されるかどうかは、対象が決まった後に別途判定されます。
        </p>
        <p>
          攻撃する前にシルヴィナが行動阻害効果を受けると、「イニシアチブ」は中断されます。たとえば、戦闘開始時のメヒラの「魅了の波」による「虜」状態や、対象の近くにいるリュボミルの覚醒の力によるスタンです。
        </p>
        <p>
          対象の周囲に壁があったり、対象の味方がいたりすると、シルヴィナは続けて攻撃しにくくなります。また、「イニシアチブ」の直後に後退させられたり弾き飛ばされたりすると、対象を撃破しきれないことがあります。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
