<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="kordan" slot-key="ultimate" name="Dominance Ring">
    <p>
      In Honor Duel the attacking side takes its first actions first. An attacking Kordan can pick
      <GuideHeroName slug="lily-may" />, <GuideHeroName slug="shadewing" /> or
      <GuideHeroName slug="evie" /> with his opening Dominance Ring before they become invincible,
      while a defending Kordan acts after them.
    </p>
    <p>
      Artifacts take effect after heroes' first actions, so on either side Kordan still picks a hero
      that <DuelItemName name="hymn-of-sacrifice" /> is about to defeat.
    </p>
    <p>On Map V, Kordan casts Dominance Ring as the battle starts if he begins next to an enemy.</p>
  </DuelSkillPart>
</template>
