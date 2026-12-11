<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="shadewing" slot-key="awakening" name="觉醒之力">
    <p>
      让队友在战斗开始时不会损失生命值的装备同样会让翼失去增益：面前格的队友装备了<DuelItemName
        name="peers-call"
      />、<DuelItemName name="reclusive-sage" />或<DuelItemName
        name="bygone-cloak"
      />时，翼一无所获。
    </p>
    <p>
      己方灵器为<DuelItemName name="lethal-elixir" />、<DuelItemName
        name="rustport-anchor"
      />或<DuelItemName name="hymn-of-sacrifice" />时，翼仍可获得增益。
    </p>
    <p class="reading-secondary">可通过翼下方的生命汲取和攻击力增益图标确认技能是否生效。</p>
  </DuelSkillPart>
</template>
