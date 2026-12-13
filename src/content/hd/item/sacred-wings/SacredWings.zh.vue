<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <p>
    这件灵器曾在战斗开始生效时，对敌方最靠前的英雄额外造成一次真实伤害，这并不在其说明之内。这是游戏缺陷，已在
    S6 1.6.2 版本修复。
  </p>
  <p>
    修复之前，双方都能造成这次伤害。即使灵器未升级、上阵英雄职业并不相同，它也会出现，并且可以直接击败<GuideHeroName
      slug="tilaya"
    />。它发生在<GuideHeroName slug="cyran" />释放终极技能之前，因此与他无关。
  </p>
</template>
