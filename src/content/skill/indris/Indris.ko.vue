<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="interaction">
        <p>
          일반 공격으로 발사하는 화살 3발은 모두 일반 공격이지만, 효과마다 세는 방식이 다릅니다.
        </p>
        <p>에너지는 공격 1회가 2회로 계산되어, 나페이의 약 2배를 회복합니다.</p>
        <p>
          잔드록의 헌팅 에코 버프는 화살 하나하나를 강화합니다. 카세디아의 버프는 한 번의 사격에서
          대상 1명에게만 대미지를 추가합니다.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
