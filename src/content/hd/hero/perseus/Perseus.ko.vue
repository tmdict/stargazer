<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="perseus" slot-key="ultimate" name="대지 가르기">
    <p>
      <DuelItemName name="bygone-cloak" /> 착용 대상에게는 페르세우스가 궁극기를 쓰지 않고 일반
      공격을 합니다. <DuelItemName name="bygone-cloak" /> 착용 탱커를
      <GuideHeroName slug="silven" />, <GuideHeroName slug="hugin" />,
      <GuideHeroName slug="cyran" />, <GuideHeroName slug="solise" />,
      <GuideHeroName slug="rowan" /> 같은 원거리 아군 앞에 세우면 그 공격을 받아 내어, 페르세우스와
      <GuideHeroName slug="kordan" /> 중심의 조합을 늦출 수 있습니다.
    </p>
    <p>
      맵 V에서 페르세우스가 가장 앞의 영웅으로 12번 또는 13번 타일에 있으면, 상대가 바로 앞에 탱커를
      배치해 궁극기 전에 일반 공격을 한 번 하게 만들 수 있습니다.
    </p>
  </DuelSkillPart>
</template>
