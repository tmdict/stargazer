<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="shadewing" slot-key="skill3" name="침식의 저주">
    <p>
      <DuelItemName name="illusion-censer" /> 효과로 인한 HP 손실과
      <DuelItemName name="bone-amulet" /> 장비의 화상은 저주 수치에 반영됩니다.
      <DuelItemName name="witchfire-bone" />, <DuelItemName name="crimson-gem" />,
      <DuelItemName name="lethal-elixir" />, <DuelItemName name="bloodlust-cleaver" />,
      <DuelItemName name="dead-tide-sail" /> 효과의 대미지는 반영되지 않습니다.
    </p>
    <p>
      <DuelItemName name="bone-amulet" /> 장비를 착용한 영웅은 스킬과 일반 공격마다 화상을
      부여하므로 저주 수치가 빠르게 쌓입니다. 여러 착용자가 같은 적을 공격해도 효과는 중첩되지
      않습니다. 대미지를 많이 입히는 영웅에게 장비하는 것이 좋습니다.
    </p>
    <p>
      저주 폭발 대미지의 상한은 윙의 공격력에 따라 정해집니다.
      <DuelItemName name="mask-of-fury" /> 장비는 상한을 높이고,
      <DuelItemName name="abyssal-mask" />, <DuelItemName name="abyssal-bell" /> 장비는 대미지
      자체를 높입니다. 대미지가 상한에 미치지 못할 때에는 상한만 높여도 효과가 적습니다.
    </p>
    <p>
      적 영웅이 <DuelItemName name="peers-call" /> 또는
      <DuelItemName name="reclusive-sage" /> 장비로 무적 상태인 동안 윙이 처치될 때에만 그 영웅은
      저주를 피할 수 있습니다.
    </p>
  </DuelSkillPart>
  <DuelSkillPart hero="shadewing" slot-key="awakening" name="각성의 힘">
    <p>
      전투 시작 시 아군이 HP를 잃지 않게 하는 장비도 윙의 버프를 막습니다. 앞 타일의 아군이
      <DuelItemName name="peers-call" />, <DuelItemName name="reclusive-sage" />,
      <DuelItemName name="bygone-cloak" /> 중 하나를 장비하고 있으면 윙은 아무것도 얻지 못합니다.
    </p>
    <p>
      아군 아티팩트가 <DuelItemName name="lethal-elixir" />,
      <DuelItemName name="rustport-anchor" /> 또는 <DuelItemName name="hymn-of-sacrifice" />일
      때에는 버프를 그대로 얻습니다.
    </p>
  </DuelSkillPart>
</template>
