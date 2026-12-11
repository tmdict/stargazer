<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="gunnar" slot-key="ultimate" name="소멸 명령">
    <p>
      전투 시작 시 <DuelItemName name="hymn-of-sacrifice" /> 효과로 군나르가 처치되면 재앙의 영역이
      계속 보일 수 있지만 버프는 주지 않습니다. 이때 해당 아군에게 남아 있는 버프 아이콘은 장비나
      아티팩트의 효과입니다.
    </p>
    <p>
      <DuelItemName name="viridian-reach" /> 효과는 군나르의 노트에서 사거리가 짧은 아군에 대해
      설명한 내용의 예외입니다. 효과를 받은 영웅은 이동할 수 없으므로, 근거리 영웅도 다가가지 않고
      제자리에서 일반 공격을 합니다.
    </p>
  </DuelSkillPart>
</template>
