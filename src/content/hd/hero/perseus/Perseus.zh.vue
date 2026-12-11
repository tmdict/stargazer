<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="perseus" slot-key="ultimate" name="神锋裂地">
    <p>
      面对装备了<DuelItemName
        name="bygone-cloak"
      />的目标时，珀尔修斯不会释放终极技能，而是进行普通攻击。让装备<DuelItemName
        name="bygone-cloak"
      />的坦克站在<GuideHeroName slug="silven" />、<GuideHeroName slug="hugin" />、<GuideHeroName
        slug="cyran"
      />、<GuideHeroName slug="solise" />或<GuideHeroName
        slug="rowan"
      />等远程友军前方，可以吸引这些攻击，拖住以珀尔修斯和<GuideHeroName
        slug="kordan"
      />为核心的阵容。
    </p>
    <p>
      在地图 V 上，若珀尔修斯作为最靠前的英雄站在 12 号或 13
      号格，对手可以把坦克放在他的正前方，使他在释放终极技能前先进行一次普通攻击。
    </p>
  </DuelSkillPart>
</template>
