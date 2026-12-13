<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="kordan" slot-key="ultimate" name="Dominance Ring">
    <p>
      Artifacts take effect after heroes' first actions, so on either side Kordan still picks a hero
      that <DuelItemName name="hymn-of-sacrifice" /> is about to defeat.
    </p>
  </DuelSkillPart>
</template>
