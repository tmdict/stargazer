<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.ko.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ko.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>전투 시작 시:</p>
        <ul>
          <li>메이가 수비 측이고 차단할 대상이 여럿이면, 가장 앞에 있는 상대를 우선합니다.</li>
          <li>메이가 공격 측이고 차단할 대상이 여럿이면, 가장 뒤에 있는 상대를 우선합니다.</li>
          <li>차단할 대상이 없으면 스톰 댄스를 대신 사용합니다.</li>
        </ul>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          메이는 두 가지 방식으로 진화합니다. HP 바와 에너지 바 아래의 경험치 바는 일반 공격과
          스킬을 사용할 때마다 차오르며, 가득 차면 진화합니다. 단비가 있으면 아군이 일시적인 속성
          버프를 줄 때에도 즉시 진화하며, 아군마다 1회씩만 발동합니다. 진화할 때마다 이후 공격 4회에
          고정 대미지가 추가되고, 단비 3레벨부터는 다음 스톰 댄스가 기본 6회에 더해 2회 더
          공격합니다.
        </p>
        <p>
          아군의 버프로 인한 진화는 메이의 공격이 시작되기 전에 버프가 적용되면 전투 시작 시의 스톰
          댄스에 온전히 반영됩니다. 목표에게 순간이동하기 전이거나, 순간이동과 첫 공격 사이면
          됩니다. 아군 n명에게 버프를 받으면 전투 시작 시의 스톰 댄스는 6+2n회 공격하며, 그중
          4n회(공격 횟수가 그보다 적으면 전부)에 진화의 고정 대미지가 추가됩니다. 이것으로 전투
          시작과 동시에 전열의 적을 처치할 수도 있습니다.
        </p>
        <p>
          비영구 속성 증가 효과란 지속 시간이 있는 버프, 또는 메이가 특정 구역 안에 있는 동안에만
          유지되는 버프를 말합니다.
        </p>
        <p>
          시전자의 첫 행동 시 부여되는 버프는 제때 적용됩니다. 이브의 승리 예고가 그 예입니다.
          대부분의 버프는 짧은 지연 후에 적용되며, 지연의 길이에 따라 결과가 달라집니다. 팔라모르와
          데이먼의 버프는 거의 즉시 적용되고, 사리에의 임무 카드와 잔드록의 러쉬 오더도 대체로 제때
          적용됩니다. 사리에의 임무 카드는 후열 영웅에게 주어지므로 제때 적용되기가 더 쉽습니다. 그
          밖에 반영되지만 지연이 있는 버프로는 후긴의 총공격, 퀸의 각성한 무자비한 의식, 메히라의
          향락의 채찍, 스칼리타가 HP가 낮은 아군에게 주는 버프, 다미안과 라이카의 버프가 있습니다.
        </p>
        <p>
          메이가 이동하기 전에 깔린 구역 버프는 메이가 그 구역 안에서 시작하거나 목표가 그 구역 안에
          있으면 반영됩니다. 잔드록의 버프처럼 경로를 따라 적용되는 버프는 메이 자신의 타일뿐 아니라
          목표가 서 있는 위치를 확인해야 합니다. 공격이 시작된 뒤에 적용된 버프도 메이를
          진화시킵니다. 남은 공격에 고정 대미지를 추가하고, 단비 3레벨부터는 진행 중인 스톰 댄스에
          공격 2회를 더합니다.
        </p>
        <p>
          메이의 목표는 배치 단계에서 게임의 목표선이 가리키는 적이지만, 영웅들의 이동에 따라 바뀔
          수 있습니다.
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
