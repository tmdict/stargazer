<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    이 아티팩트는 한때 전투 시작 시 가장 앞에 있는 영웅에게 한 차례 큰 고정 대미지를 입혔습니다.
    이는 버그였으며 S7 1.7.2 패치에서 수정되어 더 이상 발생하지 않습니다.
  </p>
  <p>
    수정되기 전에는 가장 앞에 선 <GuideHeroName slug="rowan" />,
    <GuideHeroName slug="tilaya" /> 등을 즉시 처치할 수 있었기 때문에, 약한 영웅을 가장 앞에 두는
    것은 좋지 않았습니다. 대미지는 파티 공격력에 따라 커지는 것으로 보였습니다. 이를 피한 조합이
    하나 확인된 바 있습니다: <GuideHeroName slug="zorya" />,
    <GuideHeroName slug="lily-may" /> 영웅과 <DuelItemName name="peers-call" />,
    <DuelItemName name="bygone-cloak" /> 장비.
  </p>
</template>
