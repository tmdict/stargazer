<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.ko.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ko.vue'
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
      <SkillSnippet title-key="guide-targeting">
        <p>
          투혼의 검은 에너지가 가득 찬 상태로 시작하므로, 1칸 이내에 적이 있으면 고르단은 첫 행동에
          이를 시전합니다. 모든 유닛이 행동하기 전에 이미 선택 불가 상태인 영웅은 지정되지 않습니다.
          자신의 첫 행동 시 무적이 되는 영웅은 고르단이 먼저 행동하면 지정될 수 있습니다.
        </p>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
