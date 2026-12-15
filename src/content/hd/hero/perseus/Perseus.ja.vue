<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="perseus" slot-key="ultimate" name="地割りの神槍">
    <p>
      対象が<DuelItemName
        name="bygone-cloak"
      />を装着している場合、ペルセウスは必殺技を発動せず、通常攻撃を行います。<DuelItemName
        name="bygone-cloak"
      />を装着した耐久力の高い英雄を、<GuideHeroName slug="silven" />、<GuideHeroName
        slug="hugin"
      />、<GuideHeroName slug="cyran" />、<GuideHeroName slug="solise" />、<GuideHeroName
        slug="rowan"
      />といった遠距離の味方の前に配置すると、ペルセウスの攻撃を引き受けて、ペルセウスと<GuideHeroName
        slug="kordan"
      />を軸にした編成を足止めできます。
    </p>
  </DuelSkillPart>
</template>
