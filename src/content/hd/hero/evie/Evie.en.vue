<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="evie" slot-key="ultimate" name="Intel Chase">
    <p>
      In Honor Duel the attacking side acts first: an attacking Evie teleports before a defending
      <GuideHeroName slug="thane" /> blinks, and an attacking <GuideHeroName slug="thane" /> blinks
      before a defending Evie teleports.
    </p>
    <p>
      <DuelItemName name="hymn-of-sacrifice" />, <DuelItemName name="abyssal-whispers" /> and
      <DuelItemName name="celestial-call" /> do not pick Evie. When she is the frontmost or rearmost
      hero, the next hero in line is picked.
    </p>
    <p>
      <DuelItemName name="art-of-ruling" /> and <DuelItemName name="crystal-cell" /> pass her over
      in the same way: the next frontmost or rearmost hero gets their buff at the start of a battle.
    </p>
    <p>
      <DuelItemName name="proud-greaves" /> picks its hero before Evie teleports, and applies its
      control immunity later.
    </p>
    <p>
      <DuelItemName name="astra-shine" /> deals true damage to the frontmost hero at the start of a
      battle, which is a bug. Evie cannot take this damage for her team: when she is frontmost, it
      goes to the next hero. Only <GuideHeroName slug="zorya" /> or
      <GuideHeroName slug="lily-may" /> in front avoids it.
    </p>
  </DuelSkillPart>
</template>
