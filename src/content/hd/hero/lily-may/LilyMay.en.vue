<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="lily-may" slot-key="ex" name="Rainfall Bliss">
    <p>
      Equipment takes effect in the order of the first actions, and artifacts after the first
      actions. Both come before her opening Rainstorm Ballet, so their temporary buffs can enhance
      it.
      <DuelItemName name="voice-of-sacrifice" /> on the ally behind her and
      <DuelItemName name="pioneers-choice" /> on the ally in front of her are both in time. The
      Haste of <DuelItemName name="messenger-boots" /> on a nearby ally makes her grow too, and so
      does the Haste that <DuelItemName name="fortune-touch" /> gives from level 2 for each Trial
      Card hero.
    </p>
    <p>
      <DuelItemName name="deers-blessing" /> gives its Haste when its carrier heals or shields her,
      so it depends on the carrier. <GuideHeroName slug="antandra" /> triggers it in time.
      <GuideHeroName slug="velara" />, <GuideHeroName slug="ludovic" />,
      <GuideHeroName slug="thador" /> and <GuideHeroName slug="solise" /> do not: the buff from
      <GuideHeroName slug="solise" /> comes during the ballet and adds the true damage only to the
      attacks that remain.
    </p>
    <p>
      <DuelItemName name="mask-of-fury" /> doubles her ATK, which makes the enhanced opening ballet
      far stronger.
    </p>
  </DuelSkillPart>
</template>
