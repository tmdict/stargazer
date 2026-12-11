<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="cyran" slot-key="ex" name="암울한 메아리">
    <p>
      명예의 결투에서는 멀린에 대한 침묵이 적군의 아티팩트를 봉인합니다. 봉인의 결과는 아티팩트에
      따라 다릅니다.
    </p>
    <p>다음 아티팩트는 봉인할 수 없습니다:</p>
    <ul class="duel-items">
      <li>
        <DuelItemName name="bloodlust-cleaver" />
      </li>
      <li>
        <DuelItemName name="lethal-elixir" />
      </li>
      <li>
        <DuelItemName name="pale-crown" />
      </li>
      <li>
        <DuelItemName name="bone-crushers" />
      </li>
      <li>
        <DuelItemName name="vanguard-axe" />
      </li>
      <li>
        <DuelItemName name="eclipsed-bow" />
      </li>
      <li>
        <DuelItemName name="dead-tide-amulet" />
      </li>
      <li>
        <DuelItemName name="velvet-decay" />
      </li>
    </ul>
    <p>
      다음 아티팩트는 봉인할 수 있으며, 봉인이 풀리면 그 시점에 살아 있는 영웅을 기준으로 조건을
      다시 확인합니다:
    </p>
    <ul class="duel-items">
      <li>
        <DuelItemName name="unity-pompom" />
      </li>
      <li>
        <DuelItemName name="sacred-wings" />
      </li>
      <li>
        <DuelItemName name="witchfire-bone" />
      </li>
      <li>
        <DuelItemName name="dead-tide-sail" />
      </li>
      <li>
        <DuelItemName name="essail-tome" />
      </li>
      <li>
        <DuelItemName name="rustport-anchor" />
      </li>
      <li>
        <DuelItemName name="lightbearer-badge" />
      </li>
      <li>
        <DuelItemName name="obsidian-earring" />
      </li>
      <li>
        <DuelItemName name="astra-shine" />
      </li>
      <li>
        <DuelItemName name="bloodmoon-menace" />
      </li>
    </ul>
    <p>
      다음 아티팩트는 봉인할 수 있으며, 봉인이 풀리면 배치 당시 해당 위치에 있던 영웅에게 버프가
      적용됩니다. 그 영웅이 봉인 중에 처치되었다면 원래 배치 기준으로 그다음 가장 앞 또는 가장 뒤의
      영웅에게 적용됩니다:
    </p>
    <ul class="duel-items">
      <li>
        <DuelItemName name="art-of-ruling" />
      </li>
      <li>
        <DuelItemName name="hymn-of-sacrifice" />
      </li>
      <li>
        <DuelItemName name="proud-greaves" />
      </li>
      <li>
        <DuelItemName name="crystal-cell" />
      </li>
      <li>
        <DuelItemName name="celestial-call" />
      </li>
      <li>
        <DuelItemName name="abyssal-whispers" />
      </li>
    </ul>
    <p>그 밖의 아티팩트는 봉인할 수 있으며, 봉인이 풀린 뒤 정상적으로 작동합니다.</p>
    <p class="reading-secondary">
      <DuelItemName name="relic-shard" /> 효과는 봉인 종료 직전에 모든 레오프론 아군이 처치된
      경우에도 봉인이 풀린 뒤 발동한 적이 있습니다. 따라서 발동 메시지나 시전 모션이 없다는 것만으로
      효과가 적용되지 않았다고 볼 수 없습니다. 이전 버전에서 봉인 중에
      <DuelItemName name="bone-scroll" /> 효과가 발동하던 예외는 사라진 것으로 보입니다.
    </p>
  </DuelSkillPart>
</template>
