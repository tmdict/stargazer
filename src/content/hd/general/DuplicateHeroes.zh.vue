<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <h2>同一英雄上阵多名</h2>
  <p>通过体验卡，一方可以上阵多名相同的英雄。他们的效果并不都会重复计算。</p>
  <p>
    增益只由最靠前的那一名提供一次：<GuideHeroName slug="perseus" />、<GuideHeroName
      slug="zandrok"
    />和<GuideHeroName slug="smokey-meerky" />的增益，<GuideHeroName
      slug="ravion"
    />的任务牌，以及<GuideHeroName slug="valka" />的攻击速度增益。再多上阵一名也不会追加。
  </p>
  <p>
    治疗和护盾则每一名都会提供：<GuideHeroName slug="smokey-meerky" />和<GuideHeroName
      slug="ludovic"
    />的治疗，以及<GuideHeroName slug="antandra" />的护盾。
  </p>
  <p>
    <GuideHeroName slug="velara" />在同一位置的法阵似乎只算一个：急速只降低一次，每秒也只治疗一次。
  </p>
</template>
