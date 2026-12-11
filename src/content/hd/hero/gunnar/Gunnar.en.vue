<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="gunnar" slot-key="ultimate" name="Annihilation Directive">
    <p>
      When <DuelItemName name="hymn-of-sacrifice" /> defeats Gunnar as the battle starts, the
      Doomfield can stay visible, but it gives no buff. Buff icons still shown on the ally come from
      equipment or the artifact.
    </p>
    <p>
      <DuelItemName name="viridian-reach" /> is the exception to what Gunnar's note says about an
      ally with a short range: its holder cannot move, so even a melee hero attacks from where they
      stand without walking closer.
    </p>
  </DuelSkillPart>
</template>
