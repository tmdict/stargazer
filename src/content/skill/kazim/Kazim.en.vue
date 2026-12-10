<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.en.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="interaction">
        <p>
          Soaring begins before any unit acts, so Kazim is already protected when enemies take their
          first actions, whichever team acts first. For example, Kordan cannot choose him as the
          target of Dominance Ring at the start of a battle, and the drowning from Nerion's Abyssal
          Embrace deals no damage to him.
        </p>
        <RuleOpeningInvincibility />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
