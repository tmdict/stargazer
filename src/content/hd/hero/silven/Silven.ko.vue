<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="silven" slot-key="ex" name="서임식">
    <p>명예의 결투에서 실벤은 신화 등급부터 서임식을 보유합니다.</p>
    <p>
      실벤의 시작 궁극기에 의존하는 <GuideHeroName slug="lily-may" /> 미끼 배치는 버프가 실벤의 첫
      행동보다 늦게 도착하면 실패합니다. 실벤에게 버프를 주는 아군은 실벤보다 먼저 행동하는 타일에
      배치하세요.
    </p>
  </DuelSkillPart>
</template>
