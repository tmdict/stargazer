<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    소환된 영웅은 전투 시작 직후 잠시 뒤에 등장하므로, 그보다 먼저 대상을 정하는 효과는 이 영웅을
    놓칩니다. <GuideHeroName slug="ravion" /> 영웅의 임무 카드를 받지 못하고, 속성을 내준 영웅이
    착용한 <DuelItemName name="peers-call" /> 장비도 이 영웅을 계산에 넣지 않습니다.
  </p>
  <p>
    소환된 영웅은 속성을 내준 영웅과 인접한 타일에 나타납니다. 인접한 타일이 모두 차 있으면 같은
    타일에 겹쳐 나타나고, 속성을 내준 영웅은 잠시 뒤 다른 곳으로 옮겨집니다. 소환 위치는 그 영웅이
    서 있는 곳을 따르므로, 스톰 댄스로 <GuideHeroName slug="lily-may" /> 영웅이 이동하거나
    <DuelItemName name="concealer" /> 장비로 착용자가 순간이동한 뒤에는 적 진영에 나타날 수
    있습니다.
  </p>
  <p>
    영웅을 대상으로 하는 장비 효과를 받을 수 있습니다.
    <DuelItemName name="grandmaster-crown" /> 장비가 그 예이며,
    <DuelItemName name="peers-call" /> 장비 착용자와 인접한 타일에 나타나면 그 효과도 받습니다. 이
    영웅을 처치해도 <DuelItemName name="inspiring-horn" /> 효과는 발동하지 않습니다. 전투 시작 시
    출전한 영웅이 아니기 때문입니다.
  </p>
  <p>
    앞에 있는 아군에게 버프를 주는 장비(예: <DuelItemName name="bell-of-valor" />)는 두 영웅이 같은
    타일에 겹쳐 있어도 소환된 영웅이 아닌 속성을 내준 영웅에게 적용됩니다. 인접한 아군이 없어야 하는
    <DuelItemName name="concealer" />, <DuelItemName name="night-raven" /> 등의 장비는 소환보다 먼저
    적용되므로 속성을 내준 영웅에게는 그대로 발동합니다. 소환된 영웅 자신은 이 조건을 충족할 수
    없습니다.
  </p>
  <p>전투 시간이 끝나 생존 영웅 수로 승패를 판정할 때 영웅 수에 포함되지 않습니다.</p>
  <p>
    소환되는 영웅은 모든 반신 또는 악마 영웅 중에서 정해지며,
    <GuideHeroName slug="rolan" /> 영웅처럼 이 모드에서 출전시킬 수 없는 영웅도 포함됩니다.
  </p>
</template>
