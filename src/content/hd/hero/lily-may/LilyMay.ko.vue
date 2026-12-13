<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="lily-may" slot-key="ex" name="단비">
    <p>
      장비 효과는 영웅들의 첫 행동 이후에 적용되고, 아티팩트 효과는 장비 효과 다음에 적용됩니다. 둘
      다 메이의 전투 시작 스톰 댄스보다 먼저 적용되므로, 그 일시적인 버프로 스톰 댄스를 강화할 수
      있습니다. 뒤 타일의 아군이 착용한
      <DuelItemName name="voice-of-sacrifice" /> 장비와 앞 타일의 아군이 착용한
      <DuelItemName name="pioneers-choice" /> 장비는 모두 제때 적용됩니다. 주변 아군이 착용한
      <DuelItemName name="messenger-boots" /> 장비의 급속도 메이를 진화시키며,
      <DuelItemName name="fortune-touch" /> 아티팩트가 2레벨부터 체험 카드 영웅 1명마다 주는 급속도
      마찬가지입니다.
    </p>
    <p>
      <DuelItemName name="deers-blessing" /> 장비는 착용자가 메이를 치유하거나 실드를 줄 때 급속을
      부여하므로, 착용자에 따라 결과가 달라집니다. <GuideHeroName slug="antandra" /> 영웅은 제때
      발동시킵니다. <GuideHeroName slug="velara" />, <GuideHeroName slug="ludovic" />,
      <GuideHeroName slug="thador" />, <GuideHeroName slug="solise" /> 등은 제때 발동시키지
      못합니다. <GuideHeroName slug="solise" /> 영웅의 버프는 스톰 댄스 도중에 적용되어 남은
      공격에만 고정 대미지를 추가합니다.
    </p>
    <p>
      <DuelItemName name="mask-of-fury" /> 장비는 메이의 공격력을 두 배로 높여, 강화된 전투 시작
      스톰 댄스를 훨씬 강하게 만듭니다.
    </p>
  </DuelSkillPart>
</template>
