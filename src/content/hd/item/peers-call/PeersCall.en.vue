<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    It carries its holder through the opening burst, which helps against teams built on
    <GuideHeroName slug="perseus" /> or <GuideHeroName slug="cyran" /> that are weak once their
    first burst is over.
  </p>
  <p>
    The invincibility ends when a neighbour falls, so do not put a fragile hero beside the carrier.
    Put carriers of this item beside each other, beside a carrier of
    <DuelItemName name="bygone-cloak" />, or beside a hero who cannot be targeted, such as
    <GuideHeroName slug="zorya" /> or <GuideHeroName slug="scarlita" />.
  </p>
  <p>
    A hero summoned by <DuelItemName name="celestial-call" /> or
    <DuelItemName name="abyssal-whispers" /> counts as adjacent to the hero it was drawn from.
    Protecting that hero in these ways protects the summoned one too.
  </p>
  <p>
    <GuideHeroName slug="nara" /> on the defending side chooses whom to pull after the attacking
    team's equipment has taken effect, so she passes over a carrier and pulls another hero. On the
    attacking side she does not switch targets, since the whole attacking team acts before the
    defending team.
  </p>
</template>
