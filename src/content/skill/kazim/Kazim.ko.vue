<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.ko.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.ko.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ko.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="interaction">
        <p>
          활공은 어떤 유닛도 행동하기 전에 시작되므로, 어느 진영이 먼저 행동하든 적군이 첫 행동을 할
          때 카짐은 이미 보호받고 있습니다. 예를 들어 고르단은 전투 시작 시 카짐을 투혼의 검의
          대상으로 선택할 수 없고, 네리온의 명계의 바다로 인한 익사도 카짐에게 대미지를 입히지
          못합니다.
        </p>
        <RuleOpeningInvincibility />
      </SkillSnippet>
    </template>
    <template #skill3>
      <SkillSnippet title-key="interaction">
        <p>
          바람의 결계의 급속은 비영구 속성 버프이며, 카짐의 첫 행동 시 즉시 적용됩니다. 따라서 전투
          시작 시 이런 버프에 반응하는 아군 스킬에도 반영됩니다. 실벤의 서임식이 그 예이며, 카짐이
          해당 아군보다 먼저 행동해야 합니다.
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
