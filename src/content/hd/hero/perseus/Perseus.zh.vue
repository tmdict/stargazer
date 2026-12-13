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
  </DuelSkillPart>
</template>
