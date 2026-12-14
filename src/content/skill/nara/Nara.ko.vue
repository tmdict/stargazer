<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.ko.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ko.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Nara.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          나라는 먼저 자신의 대칭 타일을 확인합니다. 그 타일에 상대가 있으면 그 상대가 대상이
          됩니다.
        </p>
        <RuleSymmetricalTile />
        <p>
          대칭 타일이 비어 있으면, 그 타일에서 시계 방향 나선으로 넓혀 가며 가장 가까운 상대를
          찾습니다:
        </p>
        <ul>
          <li><strong>1번 고리:</strong> 바로 인접한 6칸</li>
          <li><strong>2번 고리:</strong> 거리 2의 12칸</li>
          <li>이후에도 같은 방식으로 이어집니다.</li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>
          아군 진영(상대를 노릴 때)은 오른쪽 위에서 시계 방향으로 돌고, 적군 진영(상대를 노릴 때)은
          왼쪽 아래에서 반시계 방향으로 돕니다 (180° 회전).
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          나라가 목표를 확인할 때 무적, 제어 면역 또는 안정 상태인 적은 건너뛰고, 끌어당길 수 있는
          다음 적을 선택합니다. 전투 시작 시 제어 면역 상태인 판이 그 예입니다. 사리에의 임무 카드를
          가진 영웅은 건너뛰지 않습니다. 임무 카드는 전투가 시작되고 잠시 뒤, 나라가 목표를 정한
          다음에야 제어 면역 상태를 부여하기 때문입니다. 나라가 목표를 정한 뒤에 보호 효과가
          적용되면 끌어당기기는 취소되며, 다른 적에게 넘어가지 않습니다.
        </p>
        <p>
          전투 시작 시의 제어 면역 상태는 나라가 수비 측일 때에만 그 적을 건너뛰게 합니다. 공격 측이
          모두 행동한 뒤에 수비 측이 행동하기 때문입니다. 공격 측 나라도 모든 유닛이 행동하기 전에
          이미 보호받는 영웅은 건너뜁니다. 카짐, 조르아, 다미안이 그 예입니다.
        </p>
        <p>
          나라가 제어 효과를 받으면 끌어당기기가 취소됩니다. 페르세우스의 궁극기나 실비나의
          선제공격이 그 예입니다. 각성의 힘 Lv. 2부터는 망령의 사슬 시전 시 나라가 3초 동안 제어
          면역 상태가 되므로, 제어 효과로 끌어당기기가 취소되지 않습니다.
        </p>
        <p>
          다른 영웅이 끌려오는 적의 위치를 바꿀 수 있습니다. 아군 고르단이 적이 끌려오는 경로에
          투혼의 검을 시전하면 사냥 전장이 끌려오는 도중의 원거리 적을 넉백시켜 끌어당기기가
          끊깁니다. 고르단이 선택한 상대는 넉백되지 않으므로 그대로 끌려옵니다. 아군 루카는 적을
          자신의 시작 타일로 데려올 수 있으며, 아군 딜그레이의 블랙홀은 끌어당기기가 끝난 뒤 적을
          빨아들일 수 있습니다. 후긴, 신밧드, 보니처럼 자신의 스킬로 이동하는 적은 먼저 끌려온 뒤에
          이동합니다.
        </p>
        <p>
          끌어당기기가 실패한 뒤 장애물이나 움직일 수 없는 아군이 길을 막고 있으면, 나라는 4초의
          쿨타임이 끝난 뒤 다시 시도할 수 있습니다. 아래 그림은 각 맵의 예시입니다.
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.blockMap1" caption="맵 I" />
          <GridSnippet :grid-style="gridStyles.blockMap2" caption="맵 II" />
          <GridSnippet :grid-style="gridStyles.blockMap3Front" caption="맵 III" />
          <GridSnippet :grid-style="gridStyles.blockMap3Back" caption="맵 III" />
          <GridSnippet :grid-style="gridStyles.blockMap4" caption="맵 IV" />
          <GridSnippet :grid-style="gridStyles.blockMap5" caption="맵 V" />
        </GridSnippetRow>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
