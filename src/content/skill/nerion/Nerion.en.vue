<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.en.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.en.vue'
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet title-key="interaction">
        <p>
          The drowning applied when the battle starts also deals the damage of Drowning Doom's
          passive, so it can defeat the rearmost enemy before the battle begins. This is magic
          damage: it can crit and is lowered by damage reduction. It usually shows no damage number,
          and if the target survives, the damage shows once the battle begins.
        </p>
        <p>
          Nerion applies it with his first action. A hero who is already invincible then takes no
          damage, and one who becomes invincible with their own first action is safe only if their
          team acts before Nerion's. Other protection that is in place before any unit acts also
          holds, for example Alna's invincibility, Aliceth's Aegis Wings, Frieren's Defensive Magic
          and Pandora's box. As a rule the opening protection of Celestial, Hypogean and Dimensional
          heroes is in place in time.
        </p>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
