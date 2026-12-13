<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="zorya" slot-key="ultimate" name="수호의 고리">
    <p>
      조르아의 에너지 규칙은 명예의 결투 아티팩트와 장비에도 적용됩니다. 조르아에게 주어질 에너지는
      공격력으로 전환되고, 에너지를 빼앗는 효과는 조르아에게 적용되지 않습니다.
    </p>
    <p>
      해당 아티팩트: <DuelItemName name="art-of-ruling" />, <DuelItemName name="lithe-larkspur" />,
      <DuelItemName name="relic-shard" />, <DuelItemName name="astra-shine" />,
      <DuelItemName name="glowing-blossom" />, <DuelItemName name="fragrant-bag" />,
      <DuelItemName name="inspiring-horn" />, <DuelItemName name="crystal-dew" />. 해당 장비:
      <DuelItemName name="exquisite-leather" />, <DuelItemName name="fallen-dagger" />,
      <DuelItemName name="gaze" />, <DuelItemName name="voice-of-sacrifice" />,
      <DuelItemName name="robe-of-cemetery" />, <DuelItemName name="colorful-exoplanet" />,
      <DuelItemName name="spirit-devourer" />, <DuelItemName name="reclusive-sage" />,
      <DuelItemName name="energy-nexus" />.
    </p>
    <p>
      조르아가 <DuelItemName name="voice-of-sacrifice" /> 장비를 착용하면 에너지를 잃지 않으며, 앞
      타일의 아군은 일시적인 버프를 그대로 받습니다. <GuideHeroName slug="perseus" />,
      <GuideHeroName slug="orion" />, <GuideHeroName slug="lily-may" /> 등과 잘 맞습니다.
    </p>
    <p>
      <DuelItemName name="breeze-rider" /> 효과는 충격파마다 아군 전체의 에너지를 소모합니다.
      조르아의 에너지는 줄지 않으므로 강한 충격파가 계속 이어집니다.
    </p>
  </DuelSkillPart>
</template>
