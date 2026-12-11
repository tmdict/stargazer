<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="kordan" slot-key="ultimate" name="투혼의 검">
    <p>
      명예의 결투에서는 공격 측이 먼저 첫 행동을 합니다. 공격 측 고르단은 시작 시 투혼의 검으로
      <GuideHeroName slug="lily-may" />, <GuideHeroName slug="shadewing" />,
      <GuideHeroName slug="evie" /> 등이 무적이 되기 전에 이들을 지정할 수 있고, 수비 측 고르단은
      이들보다 나중에 행동합니다.
    </p>
    <p>
      아티팩트 효과는 영웅들의 첫 행동 이후에 적용되므로, 고르단은 공격·수비와 관계없이
      <DuelItemName name="hymn-of-sacrifice" /> 효과로 처치될 영웅도 지정합니다.
    </p>
    <p>맵 V에서 고르단이 적과 인접한 채로 시작하면 전투 시작과 동시에 투혼의 검을 시전합니다.</p>
  </DuelSkillPart>
</template>
