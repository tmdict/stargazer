<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import { gridStyles } from './LethalElixir.data'
</script>

<template>
  <p>
    이 아티팩트가 있으면 <GuideHeroName slug="smokey-meerky" /> 영웅은 전투 시작 시 적이 가장 밀집된
    구역으로 텔레포트하며, 아티팩트가 강화되면 텔레포트할 때마다 향기가 스턴을 겁니다. 이를 상대할
    때에는 팀의 핵심 영웅을 아군 무리에서 떨어뜨려 배치하고, 향기의 범위인 2칸을 염두에 두십시오.
  </p>
  <p>
    <DuelItemName name="pale-crown" /> 효과를 받는 <GuideHeroName slug="silvina" /> 영웅에게 특히
    중요합니다. 전투 시작 선제공격이 2.2배의 대미지를 입히는데, 스턴으로 끊기면 승패가 갈릴 수
    있습니다.
  </p>
  <p>
    아래 그림은 각 맵의 예시 배치입니다. 모두
    <GuideHeroName slug="silvina" /> 등 핵심 영웅을 나머지 아군과 떨어뜨려 스턴이 닿지 않게 한
    배치입니다. 보라색은 나머지 아군 영웅, 파란색은 핵심 영웅을 두기 좋은 타일, 금색은 적
    <GuideHeroName slug="smokey-meerky" /> 영웅이 아군 진영 타일 가운데 착지할 수 있는 타일입니다.
  </p>
  <GridSnippetRow>
    <GridSnippet :grid-style="gridStyles.mapI" caption="맵 I" />
    <GridSnippet :grid-style="gridStyles.mapII" caption="맵 II" />
    <GridSnippet :grid-style="gridStyles.mapIIIFront" caption="맵 III" />
    <GridSnippet :grid-style="gridStyles.mapIIIBack" caption="맵 III" />
    <GridSnippet :grid-style="gridStyles.mapIV" caption="맵 IV" />
    <GridSnippet :grid-style="gridStyles.mapV" caption="맵 V" />
  </GridSnippetRow>
  <p>
    전투 시작 시 필드에서 사라지는 영웅을 아군에 배치하면 적
    <GuideHeroName slug="smokey-meerky" /> 영웅은 이렇게 이동하지 않습니다.
    <GuideHeroName slug="lily-may" />, <GuideHeroName slug="damian" />,
    <GuideHeroName slug="shadewing" /> 등이 해당합니다.
  </p>
</template>
