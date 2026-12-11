<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="dot">
        <p>
          Continuous damage is the damage or HP loss dealt by a lasting debuff such as poison, burn
          or bleed. Repeated hits do not count as continuous damage just because they happen every
          second.
        </p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="interaction">
        <p>
          Shadewing gains the ATK bonus, the Life Drain and the shield only if the drain takes HP
          from the ally in front of him. An ally who dodges it, or who cannot lose HP at that
          moment, gives him nothing, for example Scarlita, Damian or Lily May at the start of a
          battle. Silvina in front still gives him the buffs.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
