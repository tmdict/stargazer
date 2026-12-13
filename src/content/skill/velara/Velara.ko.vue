<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="temp-buff">
        <p>
          무자비한 의식의 속성 이전은 비영구 버프입니다. 다만 각성의 힘이 있으면 전투가 끝날 때까지
          지속되므로 더 이상 비영구 버프로 보지 않습니다.
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          마법진이 활성화되는 순간 제어 면역 상태인 적은 급속 감소 효과를 받지 않으며, 마법진 범위
          안에 계속 머무는 한 제어 면역이 끝난 뒤에도 받지 않습니다. 마법진 범위를 벗어났다가 다시
          들어온 적은 급속 감소 효과를 받습니다.
        </p>
        <p>
          전투 시작 시 제어 면역 상태일 수 있는 사리에, 그리고 사리에의 임무 카드를 막 받은 영웅이
          그 예입니다. 메이도 전투 시작 시 제어 면역 상태이지만, 스톰 댄스로 마법진 범위를
          벗어났다가 돌아오므로 급속 감소 효과를 받습니다.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
