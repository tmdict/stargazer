<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="zorya" slot-key="ultimate" name="守望之环">
    <p>
      佐尔娅的能量规则同样适用于荣誉对决中的灵器和装备：本应给予她的能量会转化为攻击力，而扣除能量的效果对她无效。
    </p>
    <p>
      涉及的灵器有<DuelItemName name="art-of-ruling" />、<DuelItemName
        name="lithe-larkspur"
      />、<DuelItemName name="relic-shard" />、<DuelItemName name="astra-shine" />、<DuelItemName
        name="glowing-blossom"
      />、<DuelItemName name="fragrant-bag" />、<DuelItemName
        name="inspiring-horn"
      />和<DuelItemName name="crystal-dew" />，装备有<DuelItemName
        name="exquisite-leather"
      />、<DuelItemName name="fallen-dagger" />、<DuelItemName name="gaze" />、<DuelItemName
        name="voice-of-sacrifice"
      />、<DuelItemName name="robe-of-cemetery" />、<DuelItemName
        name="colorful-exoplanet"
      />、<DuelItemName name="spirit-devourer" />、<DuelItemName
        name="reclusive-sage"
      />和<DuelItemName name="energy-nexus" />。
    </p>
    <p>
      佐尔娅携带<DuelItemName
        name="voice-of-sacrifice"
      />时不会损失能量，面前格的队友仍可获得其临时增益，适合搭配<GuideHeroName
        slug="perseus"
      />、<GuideHeroName slug="orion" />或<GuideHeroName slug="lily-may" />。
    </p>
    <p>
      <DuelItemName
        name="breeze-rider"
      />每次冲击波都会消耗全队的能量。佐尔娅的能量不会被扣除，因此可以持续打出高伤害的冲击波。
    </p>
  </DuelSkillPart>
</template>
