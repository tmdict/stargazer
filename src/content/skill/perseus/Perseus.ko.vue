<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Perseus.data'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="temp-buff">
        <p>
          풍요의 대지의 공격력 및 방어력 증가는 그 위에 서 있는 아군에게 적용되는 비영구 버프입니다.
        </p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="temp-buff" body-key="temp-buff-definition">
        <p>
          신의 가호 Lv. 3의 효과를 발동하려면 서로 다른 두 아군의 버프가 동시에 적용되어 있어야
          합니다.
        </p>
      </SkillSnippet>
    </template>
    <template #ultimate>
      <SkillSnippet title-key="interaction">
        <p>
          전투 시작 시 페르세우스 앞 타일에 적이 있으면, 궁극기를 바로 쓸 수 있는 에너지가 있어도
          먼저 일반 공격을 한 번 합니다. 전투 시작 시 그 타일에 소환된 유닛(예: 페기의 병사)도
          여기에 포함됩니다.
        </p>
        <p>
          맵 V에서는 양쪽 진영의 타일이 맞닿아 있습니다. 18번 타일은 25번 타일과, 21번 타일은 28번
          타일과 마주 봅니다. 그중 한 타일에 있는 페르세우스의 바로 앞에는 적이 배치될 수 있습니다.
        </p>
        <GridSnippet :grid-style="gridStyles.mapV" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
