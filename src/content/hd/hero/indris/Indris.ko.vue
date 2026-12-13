<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="indris" slot-key="skill2" name="인사이트">
    <p>일반 공격으로 발사하는 화살 3발은 장비와 아티팩트마다 세는 방식이 다릅니다.</p>
    <p>
      <DuelItemName name="astral-rain" /> 효과는 공격 1회를 3회 명중으로 세므로, 인듀어는
      <GuideHeroName slug="perseus" /> 영웅보다 약 3배 빠르게 횟수를 채웁니다.
      <DuelItemName name="mindful-bow" /> 장비는 이 횟수를 늘려 주지 않습니다.
    </p>
    <p>
      에너지는 공격 1회가 2회로 계산되며, <DuelItemName name="eclipsed-bow" /> 효과로 화살 5발을 쏠
      때에도 같습니다.
    </p>
    <p><DuelItemName name="self-devourer" /> 장비는 화살마다 대미지를 추가합니다.</p>
    <p>
      <DuelItemName name="vine-hammer" /> 장비는 한 번의 사격을 공격 1회로 셉니다. 추가 대미지는
      5번째 공격에서 발생하며, <DuelItemName name="eclipsed-bow" /> 효과를 받을 때에도 같습니다.
      <DuelItemName name="astral-rain" /> 효과와 세는 방식이 다른 이유는 알려지지 않았습니다.
    </p>
    <p>
      그래서 인듀어는 <DuelItemName name="astral-rain" /> 횟수를 빠르게 쌓고
      <DuelItemName name="breeze-rider" /> 효과에 많은 에너지를 공급합니다.
    </p>
  </DuelSkillPart>
</template>
