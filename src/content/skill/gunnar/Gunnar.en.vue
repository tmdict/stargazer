<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-tile">
        <p>Absolute Defense grants a temporary buff to the ally in the Doomfield.</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          The Doomfield's ATK and range bonuses last only while Gunnar is alive and the ally stays
          on its tile. If the ally leaves, the bonuses end after about 3 seconds and the Doomfield
          disappears: returning to the tile behind Gunnar does not bring it back. If Gunnar is
          defeated, the Doomfield and both bonuses end at once.
        </p>
        <p>
          The Doomfield does not check the ally's own range. An ally with a normal attack range of 1
          or 2, for example Perseus or Korin, loses the bonuses because they still walk into their
          own range before attacking, which takes them off the tile.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
