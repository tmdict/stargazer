<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Hugin.data'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="temp-buff">
        <p>기계 연동 장치의 공격력 증가는 그 위에 서 있는 아군에게 적용되는 비영구 버프입니다.</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          기계 연동 장치의 공격력 증가와 미스터리 아머로 얻는 에너지는 전장 밖에 있는 아군에게도
          적용됩니다. 다미안이나 신밧드가 그 예입니다.
        </p>
        <p>
          신밧드는 전장 밖에서 1번 타일의 바로 뒤에, 다미안은 2번 타일의 바로 뒤에 섭니다(아래
          그림의 1과 2이며, 그 앞 타일에 후긴이 한 명씩 있습니다). 후긴을 1번 타일에 두면 신밧드가,
          2번 타일에 두면 다미안이 장치 위에 서게 됩니다.
        </p>
        <GridSnippet :grid-style="gridStyles.offField" />
        <p>해당 아군이 팀 대미지에서 차지하는 비중이 낮다면 공격력 증가의 가치는 크지 않습니다.</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
