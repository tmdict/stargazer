<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="nara" slot-key="skill2" name="铁索勾魂">
    <p>
      视哪一方先行动而定，以下效果可以让英雄免于被钩取：<DuelItemName
        name="proud-greaves"
      />、<DuelItemName name="lethal-elixir" />、<DuelItemName
        name="bloodlust-cleaver"
      />、<DuelItemName name="dead-tide-sail" />，以及因灵器而进入稳定状态的<GuideHeroName
        slug="galahad"
      />。<DuelItemName name="peers-call" />和<DuelItemName
        name="bygone-cloak"
      />只会让处于防守方的奈拉改选其他敌人。处于进攻方的奈拉不会改选，因为进攻方全员都先于防守方行动。
    </p>
    <p>
      奈拉选择目标时，受<DuelItemName name="verdant-shoot" />影响的<GuideHeroName
        slug="pang"
      />仍保有自身的免疫控制效果，因为此时灵器尚未生效。<GuideHeroName
        slug="silvina"
      />的“先发制人”则在灵器生效之后才落地，因此眩晕可以对他生效。
    </p>
    <p>
      <DuelItemName name="lethal-elixir" />和<DuelItemName
        name="hymn-of-sacrifice"
      />也可以通过控制奈拉来取消钩取。释放时处于霸体状态的奈拉不受这两者影响：她的霸体状态先于灵器效果生效。
    </p>
    <p>
      在荣誉对决中，“觉醒之力”的第2级需要达到神话。因此只有神话的奈拉在释放“铁索勾魂”时会进入霸体状态，也只有她的钩取会降低被钩取敌人的受愈和最大生命值。
    </p>
  </DuelSkillPart>
</template>
