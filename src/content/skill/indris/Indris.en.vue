<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="interaction">
        <p>
          The three arrows of a normal attack are each a normal attack, but effects count them in
          different ways.
        </p>
        <p>For Energy one attack counts as 2, about twice what Nazrik recovers.</p>
        <p>
          The buff of Zandrok's Hunter's Fury strengthens every arrow. Cassadee's buff adds its
          damage on one target of a volley only.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
