<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <DuelItemName name="gaze" /> and <DuelItemName name="concealer" /> both name a symmetrical tile
    and mean different tiles. For <DuelItemName name="gaze" /> it is the mirror tile, across the
    line between the two sides. For <DuelItemName name="concealer" /> it is the point symmetrical
    tile, the one opposite its carrier through the centre of the battlefield.
  </p>
  <p>
    Whether its carrier is unaffected does not decide whether
    <DuelItemName name="concealer" /> works. It works for <GuideHeroName slug="silvina" />,
    <GuideHeroName slug="nara" />, <GuideHeroName slug="hugin" />,
    <GuideHeroName slug="brutus" /> with <DuelItemName name="bloodlust-cleaver" />,
    <GuideHeroName slug="cecia" /> with <DuelItemName name="misery-lamp" />, and
    <GuideHeroName slug="lily-may" />, who does not teleport. It does not work for
    <GuideHeroName slug="ravion" />, <GuideHeroName slug="igor" />, <GuideHeroName slug="callan" />,
    <GuideHeroName slug="ludovic" />, <GuideHeroName slug="damian" />, or
    <GuideHeroName slug="ulmus" /> with <DuelItemName name="speed-seed" />.
  </p>
  <p>
    It also fails while a magic circle of <GuideHeroName slug="velara" /> is on the battlefield,
    which looks like a bug.
  </p>
  <p>
    <DuelItemName name="concealer" /> needs empty tiles around its carrier and costs a lot, so it is
    rarely bought. It matters most when it comes as a trial reward.
  </p>
</template>
