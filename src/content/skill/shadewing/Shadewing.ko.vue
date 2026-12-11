<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="dot">
        <p>
          지속 대미지는 독, 화상, 출혈처럼 지속되는 디버프가 입히는 대미지 또는 HP 손실을 말합니다.
          매초 반복해서 타격한다는 이유만으로는 지속 대미지에 해당하지 않습니다.
        </p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="interaction">
        <p>
          윙은 앞 타일 아군의 HP를 실제로 차감했을 때에만 공격력 보너스, 생명 흡수, 실드를
          획득합니다. 해당 아군이 이를 회피하거나 그 순간 HP를 잃을 수 없는 상태라면 아무것도 얻지
          못합니다. 전투 시작 시의 스칼리타, 다미안, 메이가 그 예입니다. 앞 타일이 실비나라면 버프를
          그대로 얻습니다.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
