<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <p>
    이 아티팩트는 한때 전투 시작 시 효과가 적용될 때 적의 가장 앞에 있는 영웅에게 설명에 없는 고정
    대미지를 추가로 입혔습니다. 이는 버그였으며 S6 1.6.2 패치에서 수정되었습니다.
  </p>
  <p>
    수정되기 전에는 양 진영 모두 이 대미지를 입힐 수 있었습니다. 아티팩트를 강화하지 않았거나 같은
    직업으로 팀을 구성하지 않아도 발생했으며, <GuideHeroName slug="tilaya" /> 영웅을 즉시 처치할 수
    있었습니다. <GuideHeroName slug="cyran" /> 영웅이 궁극기를 시전하기 전에 발생했으므로 그의
    효과가 아니었습니다.
  </p>
</template>
