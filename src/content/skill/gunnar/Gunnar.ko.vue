<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-tile">
        <p>절대 방어는 재앙의 영역에 있는 아군에게 비영구 버프를 부여합니다.</p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          재앙의 영역의 공격력과 일반 공격 사거리 증가는 군나르가 살아 있고 해당 아군이 그 타일에
          머무는 동안에만 유지됩니다. 아군이 타일을 벗어나면 약 3초 뒤 버프가 사라지고 재앙의 영역도
          함께 사라지며, 군나르 뒤로 돌아와도 다시 생성되지 않습니다. 군나르가 처치되면 재앙의
          영역과 두 버프가 즉시 사라집니다.
        </p>
        <p>
          재앙의 영역은 아군의 본래 사거리를 따지지 않습니다. 근접 영웅은 여전히 본래 사거리까지
          다가간 뒤 공격하므로, 그 타일을 벗어나 버프를 잃습니다. 페르세우스(사거리 1칸),
          콜린(사거리 2칸)이 그 예입니다.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
