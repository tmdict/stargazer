<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    它额外发射的飞弹不算普通攻击。飞弹不会为装备者或被命中的英雄提供能量，也不计入统计普通攻击次数的效果，例如<DuelItemName
      name="astral-rain"
    />。
  </p>
  <p>例如飞弹命中<GuideHeroName slug="lucca" />时，他的能量不会变化。</p>
</template>
