<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="nara" slot-key="skill2" name="铁索勾魂">
    <p>
      在荣誉对决中，进攻方先进行首次行动。因此进攻方的奈拉选择目标时，某个保护效果可能尚未生效，而到防守方的奈拉选择目标时已经生效。
    </p>
    <p>
      视时机而定，以下效果可以让英雄免于被钩取：<GuideHeroName
        slug="ravion"
      />的任务牌、<DuelItemName name="proud-greaves" />、<DuelItemName
        name="lethal-elixir"
      />、<DuelItemName name="bloodlust-cleaver" />、<DuelItemName
        name="dead-tide-sail"
      />，以及因灵器而进入稳定状态的<GuideHeroName slug="galahad" />。若<DuelItemName
        name="peers-call"
      />和<DuelItemName name="bygone-cloak" />的保护在她确认目标之前已经生效，她会改选其他敌人。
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
      />也可以通过控制奈拉来取消钩取。
    </p>
    <p>
      在荣誉对决中，技能的巅峰+效果从史诗起即可生效，因此从史诗开始，钩取还会降低被钩取敌人的受愈和最大生命值。
    </p>
  </DuelSkillPart>
</template>
