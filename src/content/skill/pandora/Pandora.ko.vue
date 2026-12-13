<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Pandora.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          맵은 가로 행으로 구성되어 있습니다. 15행(44, 45번 타일)이 적군 진영의 가장 뒤이고, 1행(1,
          2번 타일)이 아군 진영의 가장 뒤입니다.
        </p>
        <p>
          같은 행 안에서는 적군 진영의 경우 가장 왼쪽(타일 번호가 큰 쪽) 타일이 "더 뒤"이고, 아군
          진영의 경우 가장 오른쪽(타일 번호가 작은 쪽) 타일이 "더 뒤"입니다.
        </p>
        <p>가장 뒤에 있는 영웅은 육각 맵에서의 위치로 결정됩니다:</p>
        <ul>
          <li>
            <strong>아군 진영 판도라:</strong> 아군의 위치를 가장 뒤 행부터 오른쪽에서 왼쪽으로(타일
            번호가 작은 타일에서 큰 타일 순으로) 살펴보고, 처음 발견한 같은 팀 영웅을 대상으로
            삼습니다.
          </li>
          <li>
            <strong>적군 진영 판도라:</strong> 적군의 위치를 반대 순서로, 왼쪽에서 오른쪽으로(타일
            번호가 큰 타일에서 작은 타일 순으로) 살펴보고, 처음 발견한 같은 팀 영웅을 대상으로
            삼습니다.
          </li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          판도라는 전투 시작 시의 대부분의 버프가 적용되기 전에 아군을 상자에 넣습니다. 아군이
          상자에 들어가는 순간에 받은 버프는 그대로 적용됩니다. 사리에의 임무 카드나 잔드록의 러쉬
          오더가 그 예입니다. 이런 버프는 아군이 상자에서 나올 때부터 지속 시간이 흐르기 때문에,
          다른 팀원보다 약 2초 늦게 끝납니다.
        </p>
        <p>
          아군이 상자에 들어가는 순간 적이 부여한 효과도 상자에서 나올 때부터 지속 시간이 흐릅니다.
          메히라의 매혹의 광란으로 받는 효과가 그 예입니다.
        </p>
        <p>
          상자 안의 아군은 네리온이 전투 시작 시 부여하는 익사 표식의 대상이 되지만, 베라의 예고나
          보니의 쇠약 대상은 되지 않습니다.
        </p>
        <p>
          카투투카의 동작의 균형은 상자 안의 영웅도 교환의 아군 쪽이든 적군 쪽이든 대상으로 삼지만,
          그 영웅의 위치는 바꾸지 않습니다. 교환의 다른 쪽 영웅은 그대로 이동하며, 상자 안의 영웅은
          들어간 자리에서 나옵니다.
        </p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="summon">
        <p>판도라가 처치당한 뒤 남는 상자는 소환물로 취급됩니다.</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
