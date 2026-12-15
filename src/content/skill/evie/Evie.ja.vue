<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.ja.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ja.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Evie.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>
          戦闘開始時、イフリーは自身の対称マスを対象にします。情報収集の範囲は、対称マスとその周囲の6マスです。対称マスが障害物でふさがれていても、イフリーは情報収集を行います。
        </p>
        <RuleSymmetricalTile />
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.enemyTarget1" />
          <GridSnippet :grid-style="gridStyles.enemyTarget2" />
        </GridSnippetRow>
        <p>
          これらのマスを調べた後は、残りの相手の情報を1体ずつ収集します。順番は、対称マスから数えたマス数が少ない順です。距離が同じ相手が複数いる場合は、マス番号が最も小さいマスにいる相手が先に対象になります。
        </p>
        <p>
          イフリーが敵チームにいる場合は、マス番号が最も大きいマスにいる相手が先に対象になります（180°回転）。
        </p>
        <p>
          下の2つの盤面は、味方チームのイフリーと敵チームのイフリーについて、情報収集の順番を数字で示したものです。1と書かれたマスは同時に調べます。盤面の外にある数字は、フィールド外の位置を表します。
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.orderAlly" />
          <GridSnippet :grid-style="gridStyles.orderEnemy" />
        </GridSnippetRow>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          戦闘開始時にイフリーとセインのどちらが先に瞬間移動するかは、両チームの行動順で決まります。イフリーのチームが先に行動する場合は、イフリーが先に瞬間移動し、敵のセインはイフリーの移動先の周囲に着地します。セインのチームが先に行動する場合は、イフリーが瞬間移動する前に、セインがイフリーの初期位置の周囲に着地します。
        </p>
        <p>
          サリエは、イフリーが瞬間移動する前に「任務分配」の対象になる味方を選ぶため、イフリーが選ばれることもあります。イフリーの初期位置に注意してください。
        </p>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
    <template #skill3>
      <SkillSnippet title-key="guide-targeting">
        <p>
          戦闘開始時、イフリーの羽根ペンは最も後ろにいる味方（配置の中で最も後方にいる同じチームのユニット）に追随します。イフリー自身は対象になりません。
        </p>
        <p>「最も後ろ」はマス番号で決まります。</p>
        <ul>
          <li>
            <strong>味方チームのイフリー：</strong
            >マス番号が最も小さいマスにいる同じチームのユニットです。
          </li>
          <li>
            <strong>敵チームのイフリー：</strong
            >マス番号が最も大きいマスにいる同じチームのユニットです（180°回転）。
          </li>
        </ul>
        <p>
          ターゲットの矢印が示すのは最初の対象だけです。戦闘が進むと、羽根ペンは合計与ダメージが最も高い味方に移ります。
        </p>
        <GridSnippet :grid-style="gridStyles.allyTarget" />
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          羽根ペンによる攻撃力上昇は、イフリーの最初の行動と同時に効果を発揮します。そのため、シューの「授勲式」のように戦闘開始時のバフに反応する味方のスキルの条件も満たします。ただし、イフリーがその味方より先に行動する場合に限ります。
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
