<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>
          프라벨이 소환한 유닛은 소환물이며 영웅이 아닙니다. 전투 시간이 끝났을 때 생존 영웅 수로
          승패를 판정하는 모드에서는 수에 포함되지 않습니다.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
