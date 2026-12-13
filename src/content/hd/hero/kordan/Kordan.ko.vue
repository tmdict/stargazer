<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="kordan" slot-key="ultimate" name="투혼의 검">
    <p>
      아티팩트 효과는 영웅들의 첫 행동 이후에 적용되므로, 고르단은 공격·수비와 관계없이
      <DuelItemName name="hymn-of-sacrifice" /> 효과로 처치될 영웅도 지정합니다.
    </p>
  </DuelSkillPart>
</template>
