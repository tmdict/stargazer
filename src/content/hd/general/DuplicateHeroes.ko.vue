<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <h2>같은 영웅을 여러 명 배치할 때</h2>
  <p>
    체험 카드를 쓰면 한 진영에 같은 영웅을 여러 명 배치할 수 있습니다. 이때 모든 효과가 중복
    적용되는 것은 아닙니다.
  </p>
  <p>
    버프는 가장 앞에 있는 한 명만 한 번 제공합니다. <GuideHeroName slug="perseus" />,
    <GuideHeroName slug="zandrok" />, <GuideHeroName slug="smokey-meerky" /> 등의 버프,
    <GuideHeroName slug="ravion" /> 영웅의 임무 카드, <GuideHeroName slug="valka" /> 영웅의 공격
    속도 버프가 해당합니다. 한 명을 더 배치해도 추가되지 않습니다.
  </p>
  <p>
    치유와 실드는 배치한 영웅마다 제공합니다. <GuideHeroName slug="smokey-meerky" />,
    <GuideHeroName slug="ludovic" /> 등의 치유와 <GuideHeroName slug="antandra" /> 영웅의 실드가
    해당합니다.
  </p>
  <p>
    <GuideHeroName slug="velara" /> 영웅의 마법진이 같은 위치에 겹치면 하나로 작용하는 것으로
    보입니다. 급속 감소도 한 번, 초당 치유도 한 번만 적용됩니다.
  </p>
</template>
