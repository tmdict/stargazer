<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.zh.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="interaction">
        <p>
          “翱翔”在所有单位行动之前就已开始，因此无论哪一方先行动，敌方进行首次行动时卡兹姆都已受到保护。例如，戈丹无法在战斗开始时选择他作为“巨剑斗魂”的目标，涅尔瓦“冥海之拥”的“溺水”也无法对他造成伤害。
        </p>
        <RuleOpeningInvincibility />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
