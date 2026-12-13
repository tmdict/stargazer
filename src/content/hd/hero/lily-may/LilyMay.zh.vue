<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="lily-may" slot-key="ex" name="啜饮甘霖">
    <p>
      装备的效果在英雄首次行动之后生效，灵器的效果则在装备之后生效。两者都早于她开场的“疾雨之舞”，因此它们的临时增益可以强化这次“疾雨之舞”。身后队友携带的<DuelItemName
        name="voice-of-sacrifice"
      />和面前队友携带的<DuelItemName name="pioneers-choice" />都能赶上。附近队友携带的<DuelItemName
        name="messenger-boots"
      />提供的急速同样会让她成长，<DuelItemName
        name="fortune-touch"
      />从2级起为每名体验卡英雄提供的急速也是如此。
    </p>
    <p>
      <DuelItemName
        name="deers-blessing"
      />在携带者为她治疗或施加护盾时提供急速，因此取决于携带者。<GuideHeroName
        slug="antandra"
      />可以及时触发；<GuideHeroName slug="velara" />、<GuideHeroName
        slug="ludovic"
      />、<GuideHeroName slug="thador" />和<GuideHeroName slug="solise" />则赶不上：<GuideHeroName
        slug="solise"
      />的增益在“疾雨之舞”进行中才生效，只会为剩余的攻击附加真实伤害。
    </p>
    <p><DuelItemName name="mask-of-fury" />使她的攻击力翻倍，让强化后的开场“疾雨之舞”威力大增。</p>
  </DuelSkillPart>
</template>
