<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="interaction">
        <p>
          Cyran's normal attack has two animations: a left-hand strike and a staff strike. The staff
          strike appears to recover faster, so between two equally built Cyrans with the same Haste,
          the one using the staff strike casts his first ultimate sooner.
        </p>
        <p>If both use the same animation, the Cyran on the attacking side casts first.</p>
        <p>
          Distance and placement matter too: they change when the first normal attack lands, and
          with it the Energy gained.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
