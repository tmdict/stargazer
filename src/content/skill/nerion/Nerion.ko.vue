<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.ko.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ko.vue'
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet title-key="interaction">
        <p>
          전투 시작 시 부여되는 익사 표식도 수장의 파도 패시브의 대미지를 입히므로, 전투가
          본격적으로 시작되기 전에 가장 뒤의 적을 처치할 수 있습니다. 이 대미지는 마법 대미지이며,
          치명타가 발생할 수 있고 대미지 감소의 영향을 받습니다. 보통 대미지 숫자가 표시되지 않으며,
          대상이 살아남으면 전투가 시작된 뒤 대미지가 나타납니다.
        </p>
        <p>
          네리온은 첫 행동 시 익사 표식을 부여합니다. 이때 이미 무적 상태인 영웅은 대미지를 받지
          않으며, 자신의 첫 행동 시 무적이 되는 영웅은 그 진영이 네리온의 진영보다 먼저 행동할
          때에만 안전합니다. 어떤 유닛도 행동하기 전에 적용되는 다른 보호 효과도 유효합니다.
          아르나의 무적, 알렉시스의 수호의 날개, 프리렌의 방어 마법, 판도라의 상자가 그 예입니다.
          일반적으로 반신, 악마, 이계 영웅의 전투 시작 보호 효과는 제때 적용됩니다.
        </p>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
