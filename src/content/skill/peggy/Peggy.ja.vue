<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ja.vue'
import { gridStyles } from './Peggy.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>
          「王家の衛兵」は、ペギーの周囲のマスのうち、次の順番で最初に空いているマスに出現します。順番は、前方1マス、左前、右前、左後ろ、右後ろ、後方1マスです（下の盤面の1～6）。戦闘開始時の衛兵2体は、この順番で最初の空きマス2つに出現します。
        </p>
        <p>
          英雄がいるマスや障害物のあるマスは空きマスではないため、前方のマスに味方がいると、衛兵はこの順番で次のマスに出現します。ペギーの周囲に空きマスがない場合、衛兵は同じ順番で、ふさがっているマスに出現します。障害物の上に出現した衛兵は、そこから壁の向こう側へ歩いて出ることができます。
        </p>
        <GridSnippet :grid-style="gridStyles.order" />
      </SkillSnippet>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          ペギーは最初の行動で衛兵を召喚します。それより後に対象を選ぶスキルは、衛兵を対象に選ぶことがあります。メイの「疾雨の舞」、ネフィルの「狩猟対象」、ボニーの「衰え」、ネルヴァが戦闘開始時に付与する「水難」マークがその例で、いずれもペギーのチームが先に行動する場合に限ります。シルヴィナの「イニシアチブ」は衛兵をマークできませんが、その攻撃が衛兵に向け直されることはあります。
        </p>
        <p>
          敵のゴーダンの隣に衛兵が出現すると、ゴーダンは直ちに「巨剣の闘魂」を発動できます。これも、ペギーのチームが先に行動する場合に限ります。敵のペルセウスの前方1マスに衛兵が出現すると、ペルセウスは戦闘開始時の「地割りの神槍」より先に通常攻撃を行います。
        </p>
        <p>
          衛兵は、サリエの任務カードを受けることも、アンダンドラの「守護対象」に選ばれることも、カジムの「獲物」マークを付与されることもありません。
        </p>
        <p>
          片側に出現させた衛兵は敵の前列をそちらへ引きつけるため、その場から動かずに攻撃できる味方を守れます。ただし、衛兵を狙った範囲攻撃は、近くにいる味方にも当たります。
        </p>
        <p>
          以下の配置では、衛兵が敵のゴーダンの隣に出現します。盤面ごとに配置を1つ示しており、衛兵の番号は出現する順番です。
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.kordanMap1" caption="マップⅠ" />
          <GridSnippet :grid-style="gridStyles.kordanMap3" caption="マップⅢ" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile24" caption="マップⅣ" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile28" caption="マップⅣ" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile8Near" caption="マップⅣ" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile8Far" caption="マップⅣ" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile21" caption="マップⅤ" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile16" caption="マップⅤ" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile18" caption="マップⅤ" />
        </GridSnippetRow>
        <p>マップⅡ、Ⅳ、Ⅴでは、衛兵が敵のペルセウスの前方1マスに出現することがあります。</p>
        <p>
          ペギーの前方のマスに味方がいると、衛兵は横に出現します。下の盤面のように、マップⅣでは敵の前列（紫色）が衛兵に向かい、青いマスに配置した味方から離れていきます。
        </p>
        <GridSnippet :grid-style="gridStyles.sideMap4" />
        <p>
          マップⅡでペギーを壁の後ろに配置し、周囲の空きマスを少なくすると、衛兵が壁を越えて、より早く敵に近づきます。ペギーの周囲に空きマスがなければ、下の1つ目の盤面のように衛兵が2体とも壁の上に出現して壁を越えます。空きマスが1つなら、2つ目の盤面のように1体だけが壁を越えます。衛兵は、敵のゴーダンやペルセウスの戦闘開始時の必殺技を引きつけたり、前列の代わりにグウィネスやメイの攻撃を受けたりできます。ただし、ペルセウスの必殺技やタドールのノックダウンは壁の後ろの味方にも届くことがあるため、衛兵と一緒に前進する英雄を入れるか、ペギーの近くに置く味方を1体だけにしましょう。
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.wallMap2" />
          <GridSnippet :grid-style="gridStyles.wallMap2OneFree" />
        </GridSnippetRow>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="summon">
        <p>
          この効果の発動には、異なる味方3体以上による召喚ユニットが、同時に生存している必要があります。ダイモンの守護人形とブライアンのエルーナは、フラベルなどのほかの効果では召喚ユニットとして扱われますが、この条件の数には含まれません。
        </p>
        <p>対象に選択できない召喚ユニットは、この効果を受けません。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
