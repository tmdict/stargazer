<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.ja.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ja.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Nara.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          ナーラはまず自身の対称マスを確認します。そこに相手がいれば、その相手が対象になります。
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
          相手を狙う場合、味方チームのナーラは右上から時計回りに、敵チームのナーラは左下から反時計回りに探します（180°回転）。
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          ナーラが対象を確認する時点で無敵、スーパーアーマー、安定のいずれかの状態にある敵は対象から外れ、引き寄せることのできる次の敵が選ばれます。戦闘開始時にスーパーアーマー状態になっているパンがその例です。サリエの任務カードを受けた英雄は対象から外れません。任務カードによってスーパーアーマー状態になるのは戦闘開始の少し後で、ナーラが対象を選び終えた後だからです。対象を選んだ後に相手がこうした状態になった場合、引き寄せは取り消され、別の敵に向け直されることもありません。
        </p>
        <p>
          戦闘開始時のスーパーアーマー状態によって敵が対象から外れるのは、ナーラが防衛側の場合だけです。攻撃側のチーム全員が、防衛側のチームより先に行動するためです。ただし攻撃側のナーラでも、カジム、ザレリヤ、ダミアンのように、どのユニットも行動しないうちから守られている英雄は対象から外します。
        </p>
        <p>
          ナーラが行動阻害効果を受けると、引き寄せは取り消されます。ペルセウスの必殺技やシルヴィナの「イニシアチブ」がその例です。覚醒の力Lv.2を解放していれば、「クルーエルチェイン」発動時にナーラが3秒間スーパーアーマー状態になるため、行動阻害効果で引き寄せが取り消されることはなくなります。
        </p>
        <p>
          引き寄せた敵は、ほかの英雄によって動かされることがあります。味方のゴーダンが敵の引き寄せ経路上で「巨剣の闘魂」を発動すると、引き寄せの途中にいる遠距離の敵が後退させられ、引き寄せはそこで終わります。ゴーダンの挑戦対象になった敵は後退しないため、その場合は最後まで引き寄せられます。味方のルカは敵を自身の初期位置まで運ぶことがあり、味方のディアグレスのブラックホールは、引き寄せの後で敵を吸い込むことがあります。フーキン、シンドバッド、ボニーのように自身のスキルで移動する敵は、先に引き寄せられ、その後で離れていきます。
        </p>
        <p>
          引き寄せに失敗した後、壁や動けない味方に進路をふさがれている場合、ナーラは4秒のCDが終わると再び引き寄せを試みることができます。下の盤面は、各マップでの例です。
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.blockMap1" caption="マップⅠ" />
          <GridSnippet :grid-style="gridStyles.blockMap2" caption="マップⅡ" />
          <GridSnippet :grid-style="gridStyles.blockMap3Front" caption="マップⅢ" />
          <GridSnippet :grid-style="gridStyles.blockMap3Back" caption="マップⅢ" />
          <GridSnippet :grid-style="gridStyles.blockMap4" caption="マップⅣ" />
          <GridSnippet :grid-style="gridStyles.blockMap5" caption="マップⅤ" />
        </GridSnippetRow>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
