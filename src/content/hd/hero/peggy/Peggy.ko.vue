<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="peggy" slot-key="ultimate" name="소라 호각">
    <p>
      근위대원은 아티팩트 효과가 적용되기 전에 이미 필드에 있으므로, 많은 아티팩트가 근위대원에게도
      적용됩니다. 근위대원은 <DuelItemName name="inspiring-horn" />,
      <DuelItemName name="fragrant-bag" />, <DuelItemName name="crimson-gem" />,
      <DuelItemName name="luxurious-sachet" />, <DuelItemName name="relic-shard" />,
      <DuelItemName name="illusion-censer" />, <DuelItemName name="crystal-cell" /> 효과의 버프를
      받고, 적의 <DuelItemName name="gruglin-mask" />,
      <DuelItemName name="illusion-censer" /> 효과도 근위대원에게 적용됩니다.
    </p>
    <p>
      근위대원은 <DuelItemName name="art-of-ruling" />, <DuelItemName name="crystal-cell" /> 효과의
      가장 앞 유닛이 될 수 있고, <DuelItemName name="celestial-call" />,
      <DuelItemName name="abyssal-whispers" />, <DuelItemName name="viridian-reach" /> 효과의 가장
      뒤 유닛이 될 수 있습니다. 페기가 공격 측일 때에는 <DuelItemName name="swifty-book" />,
      <DuelItemName name="lucky-cage" />, <DuelItemName name="hunters-spear" />,
      <DuelItemName name="flame-orb" /> 효과의 대상이 될 수도 있습니다.
    </p>
    <p>
      근위대원은 <DuelItemName name="swordheart-oathstone" />, <DuelItemName name="unity-pompom" />,
      <DuelItemName name="hymn-of-sacrifice" />, <DuelItemName name="proud-greaves" />,
      <DuelItemName name="astral-rain" />, <DuelItemName name="golden-blooms" />,
      <DuelItemName name="pure-nectar" />, <DuelItemName name="sacred-wings" />,
      <DuelItemName name="crystal-dew" />, <DuelItemName name="fortune-touch" /> 효과를 전혀 받지
      않습니다. 또한 <DuelItemName name="art-of-ruling" />,
      <DuelItemName name="lightbearer-badge" /> 효과의 급속과
      <DuelItemName name="inspiring-horn" /> 효과 중 적에게 적용되는 부분도 받지 않으며,
      <DuelItemName name="fragrant-bag" /> 효과가 사라지는 조건에도 포함되지 않습니다.
    </p>
    <p>
      근위대원에게 적용되지 않는 장비: <DuelItemName name="decaying-ring" />,
      <DuelItemName name="bone-amulet" />, <DuelItemName name="stalwart-helmet" />,
      <DuelItemName name="frost-walker" />, <DuelItemName name="coexistence" />. 전투 시작 시의
      근위대원만 페기가 자신의 장비로 얻은 속성을 계승합니다.
    </p>
    <p>
      <DuelItemName name="concealer" /> 장비를 착용한 페기는 반대편 타일로 이동하지만, 근위대원은
      페기가 배치된 타일 주변에 나타납니다.
    </p>
  </DuelSkillPart>
</template>
