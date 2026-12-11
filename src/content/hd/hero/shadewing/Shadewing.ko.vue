<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="shadewing" slot-key="awakening" name="각성의 힘">
    <p>
      전투 시작 시 아군이 HP를 잃지 않게 하는 장비도 윙의 버프를 막습니다. 앞 타일의 아군이
      <DuelItemName name="peers-call" />, <DuelItemName name="reclusive-sage" />,
      <DuelItemName name="bygone-cloak" /> 중 하나를 장비하고 있으면 윙은 아무것도 얻지 못합니다.
    </p>
    <p>
      아군 아티팩트가 <DuelItemName name="lethal-elixir" />,
      <DuelItemName name="rustport-anchor" /> 또는 <DuelItemName name="hymn-of-sacrifice" />일
      때에는 버프를 그대로 얻습니다.
    </p>
    <p class="reading-secondary">
      윙 아래의 생명 흡수와 공격력 버프 아이콘으로 스킬 발동 여부를 확인할 수 있습니다.
    </p>
  </DuelSkillPart>
</template>
