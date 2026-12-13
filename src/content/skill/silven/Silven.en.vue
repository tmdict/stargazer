<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.en.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.en.vue'
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet title-key="interaction">
        <p>
          Two temporary stat buffs from different allies before his first action give Silven enough
          Energy to cast Aloft Edge as the battle starts. A buff from an ally who acts after him
          arrives too late, and he makes a normal attack first.
        </p>
        <p>
          This decides a Lily May bait, where a hero casts an Ultimate at the very start so that
          Lily May spends her interrupt on it and a carry's Ultimate then goes through. With Silven
          as the bait, the setup fails when his buffs arrive after his first action, so place the
          allies who buff him on tiles that act before his.
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
