<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ko.vue'
import { gridStyles } from './Thane.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>열은 세인이 선 타일에서 상대 진영 쪽으로 곧게 이어지는 타일의 줄입니다.</p>
        <p>
          세인은 먼저 자신이 위치한 열(1)에서 가장 뒤에 있는 상대와 대결하고, 이어서 왼쪽 열(2),
          오른쪽 열(3) 순으로 대결합니다. 왼쪽과 오른쪽은 세인이 상대를 바라보는 방향을 기준으로
          하므로, 적군 진영의 세인은 좌우가 반대입니다 (180° 회전).
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
      <SkillSnippet title-key="guide-targeting-detail" collapsed>
        <p>
          대결 상대는 전투가 시작될 때 적군 영웅의 위치를 기준으로 정해집니다. 적군 영웅이 없는 열은
          건너뜁니다. 상대가 이동하거나 타겟팅 불가 상태가 되어도 계속 세인의 대결 상대이며, 다른
          영웅이 대신하지 않습니다.
        </p>
        <p>
          세인은 상대와 인접한 빈 타일 중 자신이 서 있는 위치에서 칸 수가 가장 적은 타일에
          착지합니다. 거리가 같은 타일이 여럿이면 상대 주변의 정해진 방향 순서에서 가장 앞선 타일을
          고릅니다. 이 순서는 전장에서 양쪽 팀 모두 같으며, 세인의 진영에 따라 회전하지 않습니다.
          그래서 상대가 왼쪽에 있을 때의 순서는 오른쪽에 있을 때 순서의 거울상이 아닙니다. 아래
          그림에서 앞의 세 개는 아군 진영의 세인, 뒤의 세 개는 적군 진영의 세인입니다. 상대 주변
          타일이 모두 차 있어도 그중 가장 가까운 타일에 착지합니다.
        </p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingOwn" caption="자신이 위치한 열" />
          <GridSnippet :grid-style="gridStyles.landingLeft" caption="왼쪽 열" />
          <GridSnippet :grid-style="gridStyles.landingRight" caption="오른쪽 열" />
        </GridSnippetRow>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingEnemyOwn" caption="자신이 위치한 열" />
          <GridSnippet :grid-style="gridStyles.landingEnemyLeft" caption="왼쪽 열" />
          <GridSnippet :grid-style="gridStyles.landingEnemyRight" caption="오른쪽 열" />
        </GridSnippetRow>
      </SkillSnippet>
      <SkillSnippet title-key="interaction-detail" collapsed>
        <p>
          대결이 진행되는 동안 상대는 전투 시작 스킬을 시전할 수 없습니다. 실비나의 선제공격이나
          나라의 망령의 사슬이 그 예입니다. 이 스킬은 사라지지 않고 대결이 끝난 뒤 시전됩니다.
          사트라나와 보니의 전투 시작 스킬도 같은 방식으로 늦어집니다. 제어 면역 또는 무적 상태인
          상대는 이 제한을 받지 않습니다.
        </p>
        <p>
          세인이 도착했을 때 이미 시전 중인 스킬은 끊기지 않습니다. 적과 인접한 고르단은 첫 행동 시
          투혼의 검을 시전하며, 이는 세인의 순간이동보다 먼저입니다.
        </p>
        <p>
          세인의 순간이동과 이브의 전투 시작 순간이동은 두 진영의 행동 순서에 따라 이루어집니다.
          세인의 진영이 먼저 행동하면 세인은 이브의 시작 위치 주변에 착지하고, 그렇지 않으면 이브가
          이동한 위치 주변에 착지합니다. 세인은 순간이동하기 전, 첫 행동 시 제어 면역 상태가 되므로,
          세인이 나라보다 먼저 행동하면 나라의 망령의 사슬은 세인을 건너뜁니다.
        </p>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
