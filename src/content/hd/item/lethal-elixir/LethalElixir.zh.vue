<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import { gridStyles } from './LethalElixir.data'
</script>

<template>
  <p>
    拥有这件灵器时，<GuideHeroName
      slug="smokey-meerky"
    />会在战斗开始时传送到敌人最密集的区域；灵器升级后，每次传送后香薰还会造成眩晕。面对它时，应让队伍依赖的核心英雄远离己方人群，并留意香薰2格的范围。
  </p>
  <p>
    这对搭配<DuelItemName name="pale-crown" />的<GuideHeroName
      slug="silvina"
    />尤其重要。她开场的“先发制人”造成2.2倍伤害，若被眩晕打断，胜负可能就此决定。
  </p>
  <p>
    下列各图为每张地图上的示例阵型。每种阵型都让<GuideHeroName
      slug="silvina"
    />这样的核心英雄远离队伍中的其他英雄，以免被眩晕波及：紫色为其他英雄，蓝色为适合放置核心英雄的格子，金色为敌方<GuideHeroName
      slug="smokey-meerky"
    />可能落在己方格子上的位置。
  </p>
  <GridSnippetRow>
    <GridSnippet :grid-style="gridStyles.mapI" caption="地图 I" />
    <GridSnippet :grid-style="gridStyles.mapII" caption="地图 II" />
    <GridSnippet :grid-style="gridStyles.mapIIIFront" caption="地图 III" />
    <GridSnippet :grid-style="gridStyles.mapIIIBack" caption="地图 III" />
    <GridSnippet :grid-style="gridStyles.mapIV" caption="地图 IV" />
    <GridSnippet :grid-style="gridStyles.mapV" caption="地图 V" />
  </GridSnippetRow>
  <p>
    如果己方上阵了战斗开始时会从场上消失的英雄，例如<GuideHeroName
      slug="lily-may"
    />、<GuideHeroName slug="damian" />或<GuideHeroName slug="shadewing" />，敌方的<GuideHeroName
      slug="smokey-meerky"
    />就不会这样移动。
  </p>
</template>
