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
        <p>
          적 에너지 바 아래의 보라색 바가 저주 수치를 보여 주므로, 어떤 효과가 반영되는지 확인할 수
          있습니다.
        </p>
        <p>
          반영되는 효과로는 윙 자신의 혈독의 깃털과 꿰뚫는 발톱의 상처, 미라엘의 작열하는 불길,
          사트라나의 충만한 열정으로 인한 점화, 보니의 쇠약, 알렉시스의 수호의 날개로 인한 HP 손실,
          귀네스의 화염의 화살로 인한 연소, 루보미르의 죽음의 꽃밭이 있습니다.
        </p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="interaction">
        <p>
          윙은 앞 타일 아군의 HP를 실제로 차감했을 때에만 공격력 보너스, 생명 흡수, 실드를
          획득합니다. 해당 아군이 이를 회피하거나 그 순간 HP를 잃을 수 없는 상태라면 아무것도 얻지
          못합니다. 전투 시작 시의 스칼리타, 다미안, 메이가 그 예입니다. 앞 타일이 실비나라면 버프를
          그대로 얻습니다. 실비나는 전투가 시작되고 잠시 뒤에야 자신의 타일을 떠나기 때문입니다.
        </p>
        <p>
          윙 아래에 표시되는 생명 흡수와 공격력 아이콘으로 스킬이 발동했는지 확인할 수 있습니다.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
