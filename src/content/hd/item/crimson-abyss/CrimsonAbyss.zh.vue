<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <p>
    终极技能消耗的是生命值而非能量，因此装备者在战斗开始时就能释放，之后每次冷却结束都能再次释放。终极技能需要持续消耗能量的英雄无法这样使用：<GuideHeroName
      slug="velara"
    />、<GuideHeroName slug="galahad" />、<GuideHeroName slug="faramor" />、<GuideHeroName
      slug="shakir"
    />、<GuideHeroName slug="pang" />、<GuideHeroName slug="marcille" />、<GuideHeroName
      slug="senea"
    />和<GuideHeroName slug="zorya" />。
  </p>
  <p>
    <GuideHeroName
      slug="nara"
    />同样不会立即释放，因为她的终极技能要等敌人生命值较低时才会触发。<GuideHeroName
      slug="alsa"
    />可以立即释放并进入战斗姿态，但之后的每次重击仍需要能量。
  </p>
  <p>
    生命值不足30%的装备者在支付代价后会保留1点生命值，不会因此阵亡，并且每次冷却结束时仍能继续释放。
  </p>
</template>
