<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import { gridStyles } from './HymnOfSacrifice.data'
</script>

<template>
  <p>
    희생자는 즉시 처치되며, 이는 대미지도 HP 손실도 아닙니다. <DuelItemName name="hunting-armor" />,
    <DuelItemName name="bygone-cloak" />, <DuelItemName name="survivor" /> 등의 장비로 막을 수 없고,
    <DuelItemName name="peers-call" /> 또는 <DuelItemName name="reclusive-sage" /> 장비의 선택 불가
    상태로도 막을 수 없습니다. 영웅 스킬과 장비 효과는 아티팩트보다 먼저 적용되므로, 희생자는
    처치되기 전이나 처치될 때 발동하는 효과를 그대로 제공합니다.
  </p>
  <p>
    그대로 발동하는 스킬: <GuideHeroName slug="eironn" /> 영웅은 전투 시작 궁극기를 시전합니다.
    <GuideHeroName slug="mikola" /> 영웅의 경기장은 남습니다. <GuideHeroName slug="thador" /> 영웅은
    뒤에 있는 영웅에게 에너지를 줍니다. <GuideHeroName slug="lily-may" /> 영웅은 적
    <GuideHeroName slug="eironn" /> 영웅의 전투 시작 궁극기를 차단합니다.
    <GuideHeroName slug="perseus" /> 영웅은 범위 버프를 주며, 이는 전투 시작 스톰 댄스를 강화하고
    <GuideHeroName slug="silven" /> 영웅을 강화하기에 충분합니다. 체험 카드로 출전한 경우 제어 면역
    상태가 되어 고정 대미지도 입힙니다. <GuideHeroName slug="valka" /> 영웅은 공격 속도 버프를
    줍니다. <GuideHeroName slug="cyran" /> 영웅은 적의 아티팩트를 봉인합니다.
    <GuideHeroName slug="nerion" /> 영웅은 전투 시작 대상에게 익사를 부여합니다.
    <GuideHeroName slug="peggy" /> 영웅은 근위대원을 소환합니다.
    <GuideHeroName slug="kordan" /> 영웅은 맵 V에서 적과 인접하게 배치된 경우에만 전투 시작 궁극기를
    시전해 사냥 전장을 남깁니다.
  </p>
  <p>
    희생자가 착용해도 발동하는 장비. 뒤에 있는 아군에게 버프를 주는 장비:
    <DuelItemName name="silent-helmet" />, <DuelItemName name="gale-glorifier" />,
    <DuelItemName name="instructor" />, <DuelItemName name="blossom-light" />,
    <DuelItemName name="ancestral-blessing" />, <DuelItemName name="instruction-medal" />,
    <DuelItemName name="pioneers-choice" />. 처치될 때 발동하는 장비:
    <DuelItemName name="frost-emblem" />, <DuelItemName name="violet-horn" />,
    <DuelItemName name="heroic-spirit" />. 팀 전체에 적용되는 장비:
    <DuelItemName name="decaying-ring" />, <DuelItemName name="grandmaster-crown" />,
    <DuelItemName name="grandmaster-emblem" />, <DuelItemName name="concealer" />.
  </p>
  <p>
    다른 아군은 희생자 기본 속성의 20%를 얻으므로, 기본 속성을 올려 주는 장비는 그 수치도 올려
    줍니다: <DuelItemName name="mask-of-fury" />, <DuelItemName name="night-raven" />,
    <DuelItemName name="sword-of-justice" />, <DuelItemName name="peers-call" />,
    <DuelItemName name="grandmaster-crown" />.
  </p>
  <p>
    다시 돌아오는 영웅도 있습니다. <GuideHeroName slug="saida" /> 영웅은 씨앗 하나를 소모해
    부활합니다. <GuideHeroName slug="athalia" /> 영웅은 스피어 형태로 남습니다.
    <GuideHeroName slug="berial" /> 영웅은 10초 동안 그림자에 숨고, 그동안 적이 처치되면 부활합니다.
    <GuideHeroName slug="talene" /> 영웅은 부활합니다. <GuideHeroName slug="thoran" /> 영웅의 경우는
    확인되지 않았습니다.
  </p>
  <p>
    <GuideHeroName slug="shadewing" /> 영웅은 각성의 힘으로 지정한 아군에게서 HP 10%를 흡수합니다.
    희생자를 지정하면 어차피 잃을 HP를 버프로 바꿀 수 있습니다.
  </p>
  <p>
    맵 V에서는 양 진영의 타일이 맞닿을 수 있습니다. 가장 앞에 선 적
    <GuideHeroName slug="kordan" /> 영웅 앞에 희생자를 배치하면 전투 시작 궁극기를 희생자에게 쓰게
    할 수 있습니다.
  </p>
  <GridSnippet :grid-style="gridStyles.mapV" />
  <p>
    상대의 송가로 희생된 적은 처치된 적으로 취급되므로 <DuelItemName name="inspiring-horn" /> 같은
    효과를 발동시킬 수 있습니다. 아군의 희생자는 아군에게 적 처치로 취급되지 않습니다. 희생자가
    <GuideHeroName slug="silvina" /> 영웅의 표식 대상이면 희생자가 처치될 때 공포 효과가 발동할 수
    있으므로, 희생자를 아군과 떨어뜨려 두십시오. 주로 후열을 표식 대상으로 삼기 때문에 희생자가 항상
    대상이 되는 것은 아닙니다.
  </p>
  <p>
    마지막 일격을 막는 효과는 <DuelItemName name="hunting-armor" />,
    <DuelItemName name="survivor" /> 장비와 중첩됩니다. <GuideHeroName slug="brutus" /> 영웅의 경우
    자신의 불굴, <DuelItemName name="hunting-armor" /> 및 <DuelItemName name="survivor" />, 송가의
    순서로 발동합니다.
  </p>
</template>
