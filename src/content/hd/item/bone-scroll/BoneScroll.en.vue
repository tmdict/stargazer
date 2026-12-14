<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    Indomitable of <GuideHeroName slug="brutus" />, <DuelItemName name="hunting-armor" /> and this
    artifact each block a fatal blow. Indomitable goes first. With both
    <DuelItemName name="hunting-armor" /> and the scroll, only the armor works, and the artifact
    never shows as activated. So the two together are mostly a waste.
  </p>
  <p>
    The scroll protects a Mythic hero for longer than the armor does, and below Mythic the Energy
    from its upgrade can be worth more.
  </p>
  <p>
    <DuelItemName name="survivor" /> does stack with the scroll: for
    <GuideHeroName slug="brutus" /> with <DuelItemName name="survivor" /> the order is Indomitable,
    <DuelItemName name="survivor" />, then the scroll.
  </p>
  <p>
    The scroll takes effect earlier than artifacts usually do, so it can block the fatal blow of the
    opening drowning from <GuideHeroName slug="nerion" />. The seal of
    <GuideHeroName slug="cyran" /> does not stop it.
  </p>
</template>
