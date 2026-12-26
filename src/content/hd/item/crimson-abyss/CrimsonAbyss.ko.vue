<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <p>
    궁극기가 에너지 대신 HP를 소모하므로, 착용자는 전투가 시작되자마자 궁극기를 시전하고 이후
    쿨타임이 끝날 때마다 다시 시전합니다. 궁극기가 에너지를 지속적으로 소모하는 영웅에게는 통하지
    않습니다. <GuideHeroName slug="velara" />, <GuideHeroName slug="galahad" />,
    <GuideHeroName slug="faramor" />, <GuideHeroName slug="shakir" />,
    <GuideHeroName slug="pang" />, <GuideHeroName slug="marcille" />,
    <GuideHeroName slug="senea" />, <GuideHeroName slug="zorya" /> 등이 해당합니다.
  </p>
  <p>
    <GuideHeroName slug="nara" /> 영웅도 즉시 시전하지 않습니다. 궁극기가 HP가 낮은 적을 기다리기
    때문입니다. <GuideHeroName slug="alsa" /> 영웅은 즉시 시전하여 전투 태세에 들어가지만, 이후의
    내려찍기에는 여전히 에너지가 필요합니다.
  </p>
  <p>
    HP가 30% 미만인 착용자는 대가를 치른 뒤 HP 1이 남아 이로 인해 처치되지 않으며, 쿨타임이 끝날
    때마다 계속 시전합니다.
  </p>
</template>
