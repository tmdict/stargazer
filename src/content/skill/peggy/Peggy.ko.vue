<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #awakening>
      <SkillSnippet title-key="summon">
        <p>
          이 효과는 서로 다른 아군 3명 이상의 소환물이 동시에 생존해야 발동합니다. 데이먼의 인형
          수호령과 브라이언의 엘로나는 프라벨 등의 효과에서는 소환물로 취급되지만, 여기에는 포함되지
          않습니다.
        </p>
        <p>대상 지정 불가 상태인 소환물은 이 효과를 받지 못합니다.</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
