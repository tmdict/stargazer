<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <p>
    护盾并不总是会被计入。<GuideHeroName
      slug="tilaya"
    />可以整场战斗都为自己施加护盾，而这件装备却不提供任何治疗。英雄自身技能在战斗刚开始时提供的护盾，可能早于装备效果生效，因而不被计入。
  </p>
  <p>
    <GuideHeroName slug="hugin" />给<GuideHeroName slug="tilaya" />的护盾，以及<GuideHeroName
      slug="antandra"
    />给其他友军的护盾会被计入。治疗也可以作用于<GuideHeroName slug="damian" />打造的玩具车。
  </p>
  <p>它是在护盾产生时还是在护盾被消耗时计数，目前尚不清楚。</p>
</template>
