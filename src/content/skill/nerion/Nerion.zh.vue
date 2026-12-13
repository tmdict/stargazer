<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.zh.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.zh.vue'
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet title-key="interaction">
        <p>
          战斗开始时施加的“溺水”同样会造成“海葬之潮”被动效果的伤害，因此可能在战斗正式开始前就击败最靠后的敌人。该伤害为魔法伤害，可以暴击，并受伤害减免影响。它通常不显示伤害数字；若目标存活，伤害会在战斗开始后显现。
        </p>
        <p>
          涅尔瓦在首次行动时施加“溺水”。此时已处于无敌状态的英雄不会受到伤害；在自身首次行动时才进入无敌状态的英雄，只有其所在队伍先于涅尔瓦一方行动时才安全。其他在任何单位行动之前就已生效的保护同样有效，例如阿尔娜的无敌、亚莉克希的“天护光翼”、芙莉莲的“防御魔法”和潘多拉的魔盒。一般来说，半神、恶魔和虚空英雄的开场保护都能及时生效。
        </p>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
