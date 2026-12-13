<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    Its extra missile is not a normal attack. It gives no Energy to the carrier or to the hero it
    hits, and it does not count for effects that count normal attacks, such as
    <DuelItemName name="astral-rain" />.
  </p>
  <p>When it hits <GuideHeroName slug="lucca" />, for example, his Energy does not change.</p>
</template>
