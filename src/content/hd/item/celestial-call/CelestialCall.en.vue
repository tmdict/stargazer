<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    The summoned hero arrives a moment after the battle starts, so anything that picks its targets
    earlier misses it. It gets no Objective from <GuideHeroName slug="ravion" />, and
    <DuelItemName name="peers-call" /> on the hero it was drawn from does not count it.
  </p>
  <p>
    It appears on a tile next to the hero it was drawn from. If all of those are taken it stands on
    that hero's tile, and that hero is moved away a moment later. Since the summon follows where
    that hero stands, it can land on the enemy side after Rainstorm Ballet moves
    <GuideHeroName slug="lily-may" /> or <DuelItemName name="concealer" /> moves its carrier.
  </p>
  <p>
    It can receive item effects aimed at heroes, such as <DuelItemName name="grandmaster-crown" />,
    and the effect of <DuelItemName name="peers-call" /> if it appears next to a carrier. Defeating
    it does not set off <DuelItemName name="inspiring-horn" />, because it was not deployed when the
    battle started.
  </p>
  <p>
    Equipment that buffs the ally in front of its carrier, such as
    <DuelItemName name="bell-of-valor" />, still buffs the hero drawn from, never the summoned one,
    even when both stand on one tile. <DuelItemName name="concealer" /> and
    <DuelItemName name="night-raven" />, which need no ally next to their carrier, still work for
    the hero drawn from, since they take effect before the summon. The summoned hero can never meet
    that condition itself.
  </p>
  <p>
    It does not count as a hero when a battle that runs out of time is decided by the heroes left
    standing.
  </p>
  <p>
    The summoned hero is picked from every Celestial or Hypogean hero, including heroes the mode
    does not offer to deploy, such as <GuideHeroName slug="rolan" />.
  </p>
</template>
