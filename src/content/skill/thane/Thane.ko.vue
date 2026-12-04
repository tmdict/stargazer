<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Thane.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>열은 세인이 선 타일에서 상대 진영 쪽으로 곧게 이어지는 타일의 줄입니다.</p>
        <p>
          세인은 먼저 자신이 위치한 열(1)에서 가장 뒤에 있는 상대와 대결하고, 이어서 왼쪽 열(2),
          오른쪽 열(3) 순으로 대결합니다. 왼쪽과 오른쪽은 세인이 상대를 바라보는 방향을 기준으로
          하므로, 적군 진영의 세인은 좌우가 반대입니다 (180° 회전).
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
