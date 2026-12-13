<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    这件灵器曾在战斗开始时对最靠前的英雄造成一次真实伤害爆发。这是游戏缺陷，已在 S7 1.7.2
    版本修复，该爆发不再出现。
  </p>
  <p>
    修复之前，这次爆发可以直接击败站在最前方的<GuideHeroName slug="rowan" />或<GuideHeroName
      slug="tilaya"
    />，因此不宜让较弱的英雄站在最前方。其伤害似乎随队伍攻击力提高。曾有一种配置可以避开它：<GuideHeroName
      slug="zorya"
    />和<GuideHeroName slug="lily-may" />搭配<DuelItemName name="peers-call" />与<DuelItemName
      name="bygone-cloak"
    />。
  </p>
</template>
