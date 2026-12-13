<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    它能让装备者撑过开场的爆发，适合对付以<GuideHeroName slug="perseus" />或<GuideHeroName
      slug="cyran"
    />为核心、开场爆发过后便乏力的队伍。
  </p>
  <p>
    相邻友军阵亡时无敌状态就会结束，因此不要把脆弱的英雄放在装备者旁边。应让多名装备者彼此相邻，或与<DuelItemName
      name="bygone-cloak"
    />的装备者相邻，或与不可选中的英雄相邻，例如<GuideHeroName slug="zorya" />或<GuideHeroName
      slug="scarlita"
    />。
  </p>
  <p>
    由<DuelItemName name="celestial-call" />或<DuelItemName
      name="abyssal-whispers"
    />召唤的英雄算作与被抽取属性的英雄相邻。用上述方式保护那名英雄，也就保护了被召唤的英雄。
  </p>
  <p>
    处于防守方的<GuideHeroName
      slug="nara"
    />在进攻方的装备效果生效之后才选择钩取目标，因此她会跳过装备者，钩取其他英雄。处于进攻方时她不会改选目标，因为进攻方全员都先于防守方行动。
  </p>
</template>
