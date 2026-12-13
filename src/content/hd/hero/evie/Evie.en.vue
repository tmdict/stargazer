<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="evie" slot-key="ultimate" name="Intel Chase">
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
  </DuelSkillPart>
</template>
