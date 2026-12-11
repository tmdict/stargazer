<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.zh.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.zh.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.zh.vue'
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
    <template #skill3>
      <SkillSnippet title-key="interaction">
        <p>
          “风场”的急速属于非永久属性提升，在卡兹姆首次行动时立即生效。因此它可以触发友军在战斗开始时对此类增益作出反应的技能，例如休的“授勋仪式”，前提是卡兹姆先于该友军行动。
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
