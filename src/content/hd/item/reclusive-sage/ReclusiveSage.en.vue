<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    A hero who is unaffected before equipment takes effect never enters its inactive state, and so
    never gets its buff afterward: <GuideHeroName slug="lily-may" />,
    <GuideHeroName slug="viperian" />, <GuideHeroName slug="damian" />,
    <GuideHeroName slug="pang" />, <GuideHeroName slug="ludovic" /> and
    <GuideHeroName slug="sonja" />.
  </p>
  <p>
    An unaffected state that comes after equipment ends the inactive state early, and the carrier
    keeps the buff. The Objective of <GuideHeroName slug="ravion" /> does this. So does
    <GuideHeroName slug="perseus" />, who becomes unaffected once he has two or more non-permanent
    buffs.
  </p>
  <p>
    An artifact that makes a hero unaffected takes effect after equipment, so
    <DuelItemName name="bloodlust-cleaver" />, <DuelItemName name="lethal-elixir" />,
    <DuelItemName name="proud-greaves" /> and <DuelItemName name="dead-tide-sail" /> may give the
    buff in the same way, and so may a Trial Card <GuideHeroName slug="damian" />, who makes the
    front row unaffected. None of these has been tested.
  </p>
</template>
