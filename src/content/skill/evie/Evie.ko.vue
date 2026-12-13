<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.ko.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.ko.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Evie.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>
          전투가 시작되면 이브는 자신의 대칭 타일을 대상으로 삼습니다. 조사 범위는 대칭 타일과 그
          주변 6칸입니다. 대칭 타일이 장애물로 막혀 있어도 이브는 조사를 진행합니다.
        </p>
        <RuleSymmetricalTile />
        <div style="text-align: center">
          <GridSnippet :grid-style="gridStyles.enemyTarget1" layout="inline" />
          <GridSnippet :grid-style="gridStyles.enemyTarget2" layout="inline" />
        </div>
        <p>
          이 타일들 다음에는 이브가 대칭 타일에서 가까운 순서대로 남은 적군의 정보를 순차적으로
          수집합니다. 거리가 같으면 타일 번호가 가장 작은 타일의 적군을 먼저 대상으로 삼습니다.
        </p>
        <p>
          적군 진영 이브는 타일 번호가 가장 큰 타일의 적군을 먼저 대상으로 삼습니다 (180° 회전).
        </p>
        <p>
          아래 두 그림은 9번 타일의 이브와 37번 타일의 적군 진영 이브의 순서를 숫자로 보여 줍니다.
          1로 표시된 타일은 한꺼번에 조사하며, 판 밖의 숫자는 전장 밖의 위치입니다.
        </p>
        <div style="text-align: center">
          <GridSnippet :grid-style="gridStyles.orderAlly" layout="inline" />
          <GridSnippet :grid-style="gridStyles.orderEnemy" layout="inline" />
        </div>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          이브의 순간이동과 세인의 시작 순간이동은 양 진영의 행동 순서대로 이루어집니다. 이브의
          진영이 먼저 행동하면 이브가 먼저 순간이동하고, 적군 세인은 이브의 새 위치 주변에
          도착합니다. 세인의 진영이 먼저 행동하면 세인은 이브가 순간이동하기 전에 이브의 시작 위치
          주변에 도착합니다.
        </p>
        <p>
          사리에는 이브가 순간이동하기 전에 임무 수행의 대상 아군을 정하므로, 이브도 대상이 될 수
          있습니다. 이브의 시작 위치에 유의하세요.
        </p>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
    <template #skill3>
      <SkillSnippet title-key="guide-targeting">
        <p>
          전투가 시작되면 이브의 깃펜은 가장 뒤에 있는 아군(진형에서 가장 뒤쪽에 배치된 같은 팀
          영웅)을 따라갑니다. 이브 자신은 제외됩니다.
        </p>
        <p>가장 뒤는 타일 번호로 정해집니다:</p>
        <ul>
          <li><strong>아군 진영 이브:</strong> 타일 번호가 가장 작은 타일의 아군.</li>
          <li><strong>적군 진영 이브:</strong> 타일 번호가 가장 큰 타일의 아군 (180° 회전).</li>
        </ul>
        <p>
          타겟팅 화살표는 처음 대상만 표시합니다. 전투가 진행되면 깃펜은 누적 대미지를 가장 많이
          입힌 아군에게로 옮겨 갑니다.
        </p>
        <GridSnippet :grid-style="gridStyles.allyTarget" />
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          깃펜의 공격력 증가는 이브의 첫 행동 시 즉시 적용됩니다. 따라서 전투 시작 시 버프에
          반응하는 아군 스킬에도 반영됩니다. 실벤의 서임식이 그 예이며, 이브가 해당 아군보다 먼저
          행동해야 합니다.
        </p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
