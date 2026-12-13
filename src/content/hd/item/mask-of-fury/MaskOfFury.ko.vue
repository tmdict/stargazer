<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <DuelItemName name="deadly-storm" /> 장비와의 비교: 한 번의 타격 대미지는 어떤 경우든 이 가면이
    더 높습니다. 장기전에서는 공격자의 공격력이 대상의 방어력보다 높거나 비슷하면
    <DuelItemName name="deadly-storm" /> 장비가, 방어력이 훨씬 높으면 가면이 더 많은 대미지를
    입힙니다. 이는 가정한 대미지 공식으로 계산한 결과이며, 에너지와 스킬 사용 빈도는 고려하지
    않았습니다.
  </p>
  <p>
    가면은 공격력 증가와 급속 감소, 두 개의 아이콘을 표시합니다. 장비 효과가 적용되기 전에 이미 제어
    면역 상태인 영웅에게는 급속 아이콘이 표시되지 않습니다. <GuideHeroName slug="pang" />,
    <GuideHeroName slug="cyran" />, <GuideHeroName slug="lily-may" />,
    <GuideHeroName slug="damian" />, <GuideHeroName slug="ravion" /> 등이 해당하며,
    <GuideHeroName slug="thador" /> 영웅의 에너지로 전투 시작 궁극기를 시전하는
    <GuideHeroName slug="shakir" /> 영웅도 마찬가지입니다. 아티팩트로 제어 면역이 되는 영웅에게는
    아이콘이 표시됩니다. 아티팩트는 장비보다 나중에 적용되기 때문입니다.
    <DuelItemName name="bloodlust-cleaver" /> 효과를 받는 <GuideHeroName slug="brutus" />,
    <DuelItemName name="lethal-elixir" /> 효과를 받는 <GuideHeroName slug="smokey-meerky" />,
    <DuelItemName name="proud-greaves" /> 효과를 받는 후열 영웅이 그 예입니다.
    <DuelItemName name="verdant-shoot" /> 효과를 받는 <GuideHeroName slug="pang" /> 영웅은 제어
    면역이 끝난 것처럼 보인 뒤에도 급속 아이콘이 표시되지 않을 수 있으며, 그 이유는 확인되지
    않았습니다.
  </p>
  <p>
    아이콘이 없다고 불이익이 사라진 것은 아닙니다. 가면을 착용한
    <GuideHeroName slug="lily-may" /> 영웅은 착용하지 않았을 때보다 공격이 확연히 느리고,
    <GuideHeroName slug="bonnie" /> 영웅으로 한 테스트에서도 아이콘 유무와 관계없이 공격 속도가
    같았습니다. 가면의 붉은 오라도 그대로 표시됩니다. 오라와 아이콘은 별개의 표시입니다.
    <DuelItemName name="misery-lamp" /> 효과로 등장하는 미스터 칼라일도 속성 증가의 시각 효과는
    보이면서 해당 아이콘은 없을 수 있습니다.
  </p>
</template>
