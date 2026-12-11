<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.zh.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.zh.vue'
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet title-key="interaction">
        <p>
          若休在首次行动前获得来自两名不同友军的非永久属性提升，其能量便足以在战斗开始时立即释放“浮空辉刃”。来自在他之后行动的友军的增益则为时已晚，他会先进行一次普通攻击。
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
