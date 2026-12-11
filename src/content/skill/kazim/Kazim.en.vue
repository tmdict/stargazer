<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.en.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.en.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.en.vue'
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
    <template #skill3>
      <SkillSnippet title-key="interaction">
        <p>
          The wind field's Haste is a temporary stat buff that takes effect with Kazim's first
          action. So it counts for an ally's skill that reacts to such a buff at the start of a
          battle, for example Silven's Oath of Fealty, as long as Kazim acts before that ally.
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
