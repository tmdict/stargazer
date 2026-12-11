<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="silven" slot-key="ex" name="授勋仪式">
    <p>在荣誉对决中，休达到神话后拥有“授勋仪式”。</p>
    <p>
      若增益在休首次行动之后才到达，依赖休开场终极技能的<GuideHeroName
        slug="lily-may"
      />诱饵布阵就会失败。应把为他提供增益的友军放在比他先行动的格子上。
    </p>
  </DuelSkillPart>
</template>
