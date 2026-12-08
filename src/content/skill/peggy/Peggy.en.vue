<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #awakening>
      <SkillSnippet title-key="summon">
        <p>
          The bonus needs summons from 3 or more different allies alive at the same time. Daimon's
          Stitchy and Bryon's Elona do not count toward the 3, even though other effects, such as
          Florabelle's, treat them as summons.
        </p>
        <p>A summon that cannot be targeted does not receive the bonus.</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
