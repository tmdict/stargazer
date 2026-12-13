<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="evie" slot-key="ultimate" name="비밀 심문">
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
  </DuelSkillPart>
</template>
