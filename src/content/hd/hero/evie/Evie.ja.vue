<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="evie" slot-key="ultimate" name="秘密尋問">
    <p>
      <DuelItemName name="hymn-of-sacrifice" />、<DuelItemName
        name="abyssal-whispers"
      />、<DuelItemName
        name="celestial-call"
      />は、イフリーを対象に選びません。イフリーが最も前または最も後ろにいる場合は、その次の英雄が選ばれます。
    </p>
    <p>
      <DuelItemName name="art-of-ruling" />と<DuelItemName
        name="crystal-cell"
      />も、同じようにイフリーを対象から外します。戦闘開始時のバフは、次に最も前または最も後ろにいる英雄に付与されます。
    </p>
    <p>
      <DuelItemName
        name="proud-greaves"
      />は、イフリーが瞬間移動する前に対象の英雄を決め、行動阻害無効はその後で付与します。
    </p>
  </DuelSkillPart>
</template>
