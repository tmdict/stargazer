<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="kordan" slot-key="ultimate" name="巨剑斗魂">
    <p>
      在荣誉对决中，进攻方先进行首次行动。进攻方的戈丹可以在<GuideHeroName
        slug="lily-may"
      />、<GuideHeroName slug="shadewing" />或<GuideHeroName
        slug="evie"
      />进入无敌状态之前，用开场的“巨剑斗魂”选中他们；防守方的戈丹则在他们之后行动。
    </p>
    <p>
      灵器效果在英雄首次行动之后才生效，因此无论攻守，戈丹仍会选中即将被<DuelItemName
        name="hymn-of-sacrifice"
      />击败的英雄。
    </p>
    <p>在地图 V 上，若戈丹开场时与敌人相邻，他会在战斗开始时立即释放“巨剑斗魂”。</p>
  </DuelSkillPart>
</template>
