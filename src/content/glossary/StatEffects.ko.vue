<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import SkillRule from '@/components/skill/SkillRule.vue'
</script>

<template>
  <SkillRule name="속성으로 취급되는 효과">
    <p>
      <strong>이동 속도</strong>는 속성으로 취급됩니다. <GuideHeroName slug="alsa" />,
      <GuideHeroName slug="alna" /> 등이 주는 감소 효과는 <GuideHeroName slug="indris" />,
      <GuideHeroName slug="eryndor" /> 등 속성 감소에 반응하는 스킬에 반영됩니다.
    </p>
    <p>
      <strong>일반 공격 사거리</strong>는 속성으로 취급됩니다.
      <GuideHeroName slug="aliceth" /> 영웅이 주는 증가 효과는
      <GuideHeroName slug="indris" /> 영웅이 없앨 수 있습니다. 이 증가 효과로 예를 들어
      <GuideHeroName slug="mirael" /> 영웅의 사거리는 3칸에서 5칸으로 늘어납니다.
      <GuideHeroName slug="rolan" /> 영웅이 주는 속성 감소 면역은
      <GuideHeroName slug="alna" /> 영웅의 감소 효과를 막습니다.
    </p>
    <p>
      <strong>피격 에너지 회복</strong>은 속성으로 취급됩니다.
      <GuideHeroName slug="viperian" /> 영웅이 주는 감소 효과는
      <GuideHeroName slug="indris" /> 영웅의 스킬에 반영됩니다.
    </p>
    <p>
      <strong>회피율</strong>은 속성으로 취급됩니다. <GuideHeroName slug="indris" /> 영웅에게 속성
      버프가 무효화된 영웅은 <GuideHeroName slug="lorsan" /> 영웅의 버프를 받지 못합니다.
    </p>
    <p>
      <strong>속성이 아닌 것:</strong> 통솔과 위압, 입히는 대미지나 받는 대미지의 변화, 에너지를
      직접 얻거나 잃는 효과, 더 긴 에어본 시간. 예를 들어 <GuideHeroName slug="indris" /> 영웅은
      <GuideHeroName slug="tilaya" /> 영웅의 대미지 감면 효과를 없애지 못합니다.
    </p>
    <p>
      <strong>속성일 가능성이 높지만</strong> 하나씩 테스트되지는 않은 것: 에너지 회복 효율, 일반
      공격이 빗나갈 확률. <GuideHeroName slug="pandora" /> 영웅의 디버프는 속성 감소에 대한 반응을
      일으키지만, 둘 중 어느 쪽 때문인지는 알려지지 않았습니다.
    </p>
    <p>이로운 효과가 항상 속성 버프인 것은 아니며, 해로운 효과가 항상 속성 감소인 것도 아닙니다.</p>
  </SkillRule>
</template>
