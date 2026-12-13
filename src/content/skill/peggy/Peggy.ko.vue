<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ko.vue'
import { gridStyles } from './Peggy.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>
          왕실 근위대원은 페기 주변의 빈 타일 중 다음 순서에서 가장 앞선 타일에 나타납니다. 정면,
          왼쪽 앞, 오른쪽 앞, 왼쪽 뒤, 오른쪽 뒤, 바로 뒤 순서입니다(아래 그림의 1~6). 전투 시작
          시의 근위대원 2명은 앞선 빈 타일 2칸을 차지합니다.
        </p>
        <p>
          영웅이나 장애물이 있는 타일은 빈 타일이 아니므로, 앞쪽 타일에 아군을 배치하면 근위대원이
          다음 순서의 타일로 밀려납니다. 페기 주변에 빈 타일이 없으면 근위대원은 같은 순서로 이미 차
          있는 타일에 나타납니다. 장애물 위에 나타난 근위대원은 장애물에서 벽 건너편으로 걸어 나올
          수 있습니다.
        </p>
        <GridSnippet :grid-style="gridStyles.order" />
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          페기는 첫 행동 시 근위대원을 소환합니다. 그 이후에 목표를 정하는 스킬은 근위대원을 목표로
          삼을 수 있습니다. 메이의 스톰 댄스, 나페이의 사냥 대상, 보니의 쇠약, 네리온의 전투 시작
          익사 표식이 그 예이며, 페기의 진영이 먼저 행동할 때에 해당합니다. 실비나의 선제공격은
          근위대원에게 표식을 남길 수 없지만, 그 공격이 근위대원에게 옮겨질 수는 있습니다.
        </p>
        <p>
          적 고르단과 인접한 타일에 나타난 근위대원은 고르단이 투혼의 검을 즉시 시전하게 만듭니다.
          이 역시 페기의 진영이 먼저 행동할 때에만 해당합니다. 적 페르세우스의 바로 앞에 나타난
          근위대원은 페르세우스가 전투 시작 시의 대지 가르기보다 먼저 일반 공격을 하게 만듭니다.
        </p>
        <p>
          근위대원은 사리에의 임무 카드를 받지 않고, 안탄드라의 수호 대상으로 선택되지 않으며,
          카짐의 사냥감 표식도 받지 않습니다.
        </p>
        <p>
          한쪽으로 보낸 근위대원은 적 전열을 그쪽으로 끌어당겨, 이동하지 않고 공격할 수 있는 아군을
          보호합니다. 근위대원을 노린 범위 공격은 주변의 아군에게도 명중합니다.
        </p>
        <p>
          다음 배치에서는 근위대원이 적군 고르단과 인접하게 됩니다. 그림마다 배치 하나를 보여 주며,
          숫자는 근위대원이 나타나는 순서입니다.
        </p>
        <p>맵 I: 페기 16번 타일, 상대 30번 타일.</p>
        <GridSnippet :grid-style="gridStyles.kordanMap1" />
        <p>맵 III: 페기 16번 타일, 상대 30번 타일.</p>
        <GridSnippet :grid-style="gridStyles.kordanMap3" />
        <p>
          맵 IV: 페기 24번 또는 28번 타일, 상대 38번 타일. 또는 페기 8번 타일, 상대 18번 또는 22번
          타일.
        </p>
        <div style="text-align: center">
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile24" layout="inline" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile28" layout="inline" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile8Near" layout="inline" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile8Far" layout="inline" />
        </div>
        <p>맵 V: 페기 21번 타일과 상대 35번 타일, 16번 타일과 30번 타일, 18번 타일과 32번 타일.</p>
        <div style="text-align: center">
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile21" layout="inline" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile16" layout="inline" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile18" layout="inline" />
        </div>
        <p>맵 II, IV, V에서는 근위대원이 적군 페르세우스의 바로 앞에 나타날 수 있습니다.</p>
        <p>
          페기의 앞쪽 타일에 아군이 있으면 근위대원은 옆으로 나타납니다. 맵 IV에서 페기가 24번 타일,
          아군이 28번 타일에 있으면 두 번째 근위대원은 27번 타일에 나타납니다. 18번, 22번, 25번
          타일의 적 전열(보라색)은 근위대원을 공격하러 가므로, 21번, 4번, 1번 타일의
          아군(파란색)에게서 멀어집니다.
        </p>
        <GridSnippet :grid-style="gridStyles.sideMap4" />
        <p>
          맵 II에서 페기를 벽 뒤의 좁은 자리에 배치하면 근위대원이 벽을 넘어 더 빨리 적에게
          접근합니다. 페기 주변에 빈 타일이 없으면 아래 첫 번째 그림처럼 근위대원 2명이 모두 벽 위에
          나타나 벽을 넘고, 빈 타일이 1칸뿐이면 두 번째 그림처럼 1명만 벽을 넘습니다. 근위대원은
          적군 고르단이나 페르세우스의 전투 시작 궁극기를 유도하거나, 전열 대신 귀네스나 메이의
          공격을 받아낼 수 있습니다. 다만 페르세우스의 궁극기와 튜더의 넉다운은 벽 뒤의 아군에게도
          닿을 수 있으므로, 근위대원과 함께 전진할 영웅을 두거나 페기 근처에 아군을 1명만 남기는
          것이 좋습니다.
        </p>
        <div style="text-align: center">
          <GridSnippet :grid-style="gridStyles.wallMap2" layout="inline" />
          <GridSnippet :grid-style="gridStyles.wallMap2OneFree" layout="inline" />
        </div>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="summon">
        <p>
          이 효과는 서로 다른 아군 3명 이상의 소환물이 동시에 생존해야 발동합니다. 데이먼의 인형
          수호령과 브라이언의 엘로나는 프라벨 등의 효과에서는 소환물로 취급되지만, 여기에는 포함되지
          않습니다.
        </p>
        <p>대상 지정 불가 상태인 소환물은 이 효과를 받지 못합니다.</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
