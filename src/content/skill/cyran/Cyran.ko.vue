<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="interaction">
        <p>
          딜그레이의 일반 공격에는 왼손으로 때리는 동작과 지팡이로 때리는 동작, 두 가지가 있습니다.
          지팡이 동작이 더 빨리 끝나는 것으로 보이며, 급속과 육성 상태가 같다면 지팡이 동작을 쓰는
          딜그레이가 첫 궁극기를 더 빨리 사용합니다.
        </p>
        <p>양쪽이 같은 동작을 쓰면 공격 측 딜그레이가 먼저 사용합니다.</p>
        <p>
          거리와 배치도 영향을 줍니다. 첫 일반 공격이 명중하는 시점과 그에 따른 에너지 획득량이
          달라지기 때문입니다.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
