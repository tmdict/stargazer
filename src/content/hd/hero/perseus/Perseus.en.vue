<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="perseus" slot-key="ultimate" name="Divine Rend">
    <p>
      Against a target that carries <DuelItemName name="bygone-cloak" />, Perseus attacks normally
      in place of casting his ultimate. A sturdy hero with <DuelItemName name="bygone-cloak" /> in
      front of ranged allies such as <GuideHeroName slug="silven" />,
      <GuideHeroName slug="hugin" />, <GuideHeroName slug="cyran" />,
      <GuideHeroName slug="solise" /> or <GuideHeroName slug="rowan" /> draws those attacks and can
      hold up a team built on Perseus and <GuideHeroName slug="kordan" />.
    </p>
  </DuelSkillPart>
</template>
