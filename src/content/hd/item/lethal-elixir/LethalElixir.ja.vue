<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import { gridStyles } from './LethalElixir.data'
</script>

<template>
  <p>
    この霊器があると、<GuideHeroName
      slug="smokey-meerky"
    />は戦闘開始時に敵が最も密集しているエリアへ瞬間移動します。霊器のレベルを上げると、瞬間移動するたびにアロマの範囲内の敵にスタンを付与するようになります。この霊器を相手にするときは、チームの要となる英雄を味方の集団から離して配置し、アロマが届く2マスの範囲にも注意しましょう。
  </p>
  <p>
    とくに影響が大きいのは、<DuelItemName name="pale-crown" />の効果を受けた<GuideHeroName
      slug="silvina"
    />です。戦闘開始時の「イニシアチブ」は2.2倍のダメージを与えるため、スタンで中断されると勝敗が決まりかねません。
  </p>
  <p>
    下の盤面は、各マップでの配置例です。いずれも<GuideHeroName
      slug="silvina"
    />のような要となる英雄をチームのほかの英雄から離し、スタンが届かないようにしています。紫色はチームのほかの英雄、青色は要となる英雄を置くマス、金色は敵の<GuideHeroName
      slug="smokey-meerky"
    />が瞬間移動してくる可能性のある味方側のマスです。
  </p>
  <GridSnippetRow>
    <GridSnippet :grid-style="gridStyles.mapI" caption="マップⅠ" />
    <GridSnippet :grid-style="gridStyles.mapII" caption="マップⅡ" />
    <GridSnippet :grid-style="gridStyles.mapIIIFront" caption="マップⅢ" />
    <GridSnippet :grid-style="gridStyles.mapIIIBack" caption="マップⅢ" />
    <GridSnippet :grid-style="gridStyles.mapIV" caption="マップⅣ" />
    <GridSnippet :grid-style="gridStyles.mapV" caption="マップⅤ" />
  </GridSnippetRow>
  <p>
    <GuideHeroName slug="lily-may" />、<GuideHeroName slug="damian" />、<GuideHeroName
      slug="shadewing"
    />のように、戦闘開始時にフィールドから姿を消す英雄を出撃させている場合、敵の<GuideHeroName
      slug="smokey-meerky"
    />はこのようには移動しません。
  </p>
</template>
