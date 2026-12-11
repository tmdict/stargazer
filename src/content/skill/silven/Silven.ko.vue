<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.ko.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ko.vue'
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet title-key="interaction">
        <p>
          실벤이 첫 행동 전에 서로 다른 아군 2명에게서 비영구 속성 버프를 받으면, 전투 시작과 동시에
          에테르 블레이드를 시전할 만큼의 에너지를 얻습니다. 실벤보다 나중에 행동하는 아군의 버프는
          너무 늦게 도착하므로, 실벤은 먼저 일반 공격을 합니다.
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
