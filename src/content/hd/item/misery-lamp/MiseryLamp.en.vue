<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    Mr. Carlyle inherits the equipment of <GuideHeroName slug="cecia" /> and, though he is summoned,
    can set off some of it himself. With <DuelItemName name="grandmaster-crown" /> on
    <GuideHeroName slug="cecia" /> he counts as a second hero giving the crown's bonus. This does
    not show that every effect treats him as a hero.
  </p>
  <p>
    He does not receive the bonus of a <DuelItemName name="grandmaster-crown" /> that another ally
    carries. Other allies' equipment may pick its targets before he arrives; the cause is not
    confirmed.
  </p>
  <p>
    With the lamp and <DuelItemName name="grandmaster-crown" /> on <GuideHeroName slug="cecia" />:
    she gets 30%, which is 15% from herself and 15% from Mr. Carlyle. He gets 45%, which is 15% from
    himself and the 30% she gained. Other Mythic heroes get 30%. Count this inheritance when
    comparing the setup with <DuelItemName name="decaying-ring" />.
  </p>
</template>
