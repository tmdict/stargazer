<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="evie" slot-key="ultimate" name="隐秘审讯">
    <p>
      在荣誉对决中，进攻方先行动：进攻方的伊芙会在防守方<GuideHeroName
        slug="thane"
      />闪现之前瞬移，进攻方的<GuideHeroName slug="thane" />则会在防守方伊芙瞬移之前闪现。
    </p>
    <p>
      <DuelItemName name="hymn-of-sacrifice" />、<DuelItemName
        name="abyssal-whispers"
      />和<DuelItemName
        name="celestial-call"
      />不会选中伊芙。当她是最靠前或最靠后的英雄时，会顺延选中下一名英雄。
    </p>
    <p>
      <DuelItemName name="art-of-ruling" />和<DuelItemName
        name="crystal-cell"
      />同样会跳过她：战斗开始时的增益会给予下一名最靠前或最靠后的英雄。
    </p>
    <p>
      <DuelItemName name="proud-greaves" />在伊芙瞬移之前就已选定英雄，其免疫控制效果则在之后生效。
    </p>
    <p>
      <DuelItemName name="astra-shine" />会在战斗开始时对最靠前的英雄造成真实伤害，这是一个
      bug。伊芙无法替队伍承受这次伤害：当她最靠前时，伤害会转给下一名英雄。只有让<GuideHeroName
        slug="zorya"
      />或<GuideHeroName slug="lily-may" />站在最前方才能完全避免。
    </p>
  </DuelSkillPart>
</template>
