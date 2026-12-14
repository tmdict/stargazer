<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <GuideHeroName slug="brutus" />的“不屈”、<DuelItemName
      name="hunting-armor"
    />和这件灵器都能抵挡一次最后一击。“不屈”最先触发。同时拥有<DuelItemName
      name="hunting-armor"
    />和这件灵器时，只有护甲生效，灵器始终不会显示为已触发，因此两者一起使用基本是浪费。
  </p>
  <p>
    对神话品阶的英雄，这件灵器的保护时间比护甲更长；低于神话品阶时，升级后提供的能量可能更有价值。
  </p>
  <p>
    <DuelItemName name="survivor" />则可以与这件灵器叠加：对装备<DuelItemName
      name="survivor"
    />的<GuideHeroName slug="brutus" />，顺序是“不屈”、<DuelItemName
      name="survivor"
    />，然后是这件灵器。
  </p>
  <p>
    这件灵器比一般灵器更早生效，因此可以抵挡<GuideHeroName
      slug="nerion"
    />开场“溺水”的最后一击。<GuideHeroName slug="cyran" />的封印也无法阻止它。
  </p>
</template>
