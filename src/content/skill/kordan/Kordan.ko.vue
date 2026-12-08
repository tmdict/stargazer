<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="temp-buff">
        <p>사냥 전장의 공격력 증가는 그 안에 서 있는 아군에게 적용되는 비영구 버프입니다.</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          사냥 전장의 외부 대미지·치료 감소는 메아리 대미지에도 적용됩니다. 같은 메아리 공격이라도
          전장 안의 유닛은 아군과 적군을 가리지 않고 밖의 유닛보다 대미지를 덜 받습니다.
        </p>
        <p>
          따라서 적의 대미지 메아리를 상대할 때는 아군 영웅이 전장 안에서 싸우도록 배치하는 것이
          좋습니다.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
