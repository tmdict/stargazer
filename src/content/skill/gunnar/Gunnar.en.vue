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
          The Doomfield does not check the ally's own range. A melee hero still walks into their own
          range before attacking, so they leave the tile and lose the bonuses, for example Perseus
          (range 1) or Korin (range 2).
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
