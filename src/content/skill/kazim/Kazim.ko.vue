<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.ko.vue'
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
  </SkillSnippets>
</template>
