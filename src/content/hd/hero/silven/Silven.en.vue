<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="silven" slot-key="ex" name="Oath of Fealty">
    <p>In Honor Duel Silven has Oath of Fealty from Mythic tier.</p>
    <p>
      <GuideHeroName slug="lily-may" /> bait setups that rely on Silven's opening ultimate fail when
      his buffs arrive after his first action. Place the allies who buff him on tiles that act
      before his.
    </p>
  </DuelSkillPart>
</template>
