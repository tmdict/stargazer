<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    착용자가 전투 시작의 폭발적인 공격을 버티게 해 줍니다. <GuideHeroName slug="perseus" />,
    <GuideHeroName slug="cyran" /> 등을 중심으로 하여 첫 공세가 끝나면 약해지는 팀을 상대할 때
    유용합니다.
  </p>
  <p>
    인접한 아군이 쓰러지면 무적이 끝나므로 착용자 옆에 약한 영웅을 두지 마십시오. 이 장비의
    착용자끼리 인접시키거나, <DuelItemName name="bygone-cloak" /> 장비의 착용자 옆, 또는
    <GuideHeroName slug="zorya" />, <GuideHeroName slug="scarlita" /> 등 선택 불가 상태가 되는 영웅
    옆에 두는 것이 좋습니다.
  </p>
  <p>
    <DuelItemName name="celestial-call" /> 또는 <DuelItemName name="abyssal-whispers" /> 효과로
    소환된 영웅은 속성을 내준 영웅과 인접한 것으로 취급됩니다. 그 영웅을 위와 같이 보호하면 소환된
    영웅도 함께 보호됩니다.
  </p>
  <p>
    수비 측 <GuideHeroName slug="nara" /> 영웅은 공격 측의 장비 효과가 적용된 뒤에 끌어당길 대상을
    정하므로, 착용자를 건너뛰고 다른 영웅을 끌어당깁니다. 공격 측일 때에는 공격 측이 모두 행동한
    뒤에 수비 측이 행동하므로 대상을 바꾸지 않습니다.
  </p>
</template>
