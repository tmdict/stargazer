<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="evie" slot-key="ultimate" name="비밀 심문">
    <p>
      명예의 결투에서는 공격 측이 먼저 행동합니다. 공격 측 이브는 수비 측
      <GuideHeroName slug="thane" /> 순간이동보다 먼저 순간이동하고, 공격 측
      <GuideHeroName slug="thane" /> 순간이동은 수비 측 이브의 순간이동보다 먼저 이루어집니다.
    </p>
    <p>
      <DuelItemName name="hymn-of-sacrifice" />, <DuelItemName name="abyssal-whispers" />,
      <DuelItemName name="celestial-call" /> 효과는 이브를 대상으로 삼지 않습니다. 이브가 가장
      앞이나 가장 뒤의 영웅이면 그다음 영웅이 대상이 됩니다.
    </p>
    <p>
      <DuelItemName name="art-of-ruling" />, <DuelItemName name="crystal-cell" /> 효과도 마찬가지로
      이브를 건너뜁니다. 전투 시작 시 버프는 그다음 가장 앞 또는 가장 뒤의 영웅에게 적용됩니다.
    </p>
    <p>
      <DuelItemName name="proud-greaves" /> 효과는 이브가 순간이동하기 전에 대상 영웅을 정하며, 제어
      면역은 그 뒤에 적용됩니다.
    </p>
    <p>
      <DuelItemName name="astra-shine" /> 효과는 전투 시작 시 가장 앞의 영웅에게 고정 대미지를
      입히는데, 이는 버그입니다. 이브는 이 대미지를 대신 받을 수 없으며, 이브가 가장 앞에 있으면
      대미지는 그다음 영웅에게 넘어갑니다. 이를 완전히 피하려면 <GuideHeroName slug="zorya" /> 또는
      <GuideHeroName slug="lily-may" /> 중 한 명을 가장 앞에 세워야 합니다.
    </p>
  </DuelSkillPart>
</template>
