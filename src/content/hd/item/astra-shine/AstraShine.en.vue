<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    This artifact once caused a burst of true damage on the frontmost hero as a battle started. It
    was a bug, and the game fixed it in S7 1.7.2: the burst no longer happens.
  </p>
  <p>
    While it lasted, the burst could defeat a frontmost <GuideHeroName slug="rowan" /> or
    <GuideHeroName slug="tilaya" /> at once, so a weak hero in front was a poor choice. It seemed to
    grow with the team's ATK. One setup was seen to avoid it: <GuideHeroName slug="zorya" /> and
    <GuideHeroName slug="lily-may" /> with <DuelItemName name="peers-call" /> and
    <DuelItemName name="bygone-cloak" />.
  </p>
</template>
