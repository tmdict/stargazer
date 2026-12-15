<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="gunnar" slot-key="ultimate" name="殲滅命令">
    <p>
      戦闘開始時に<DuelItemName
        name="hymn-of-sacrifice"
      />でレトゥムが撃破されると、「災厄中枢」が表示されたままになることがありますが、バフは付与されません。このとき「災厄中枢」上の味方に表示されているバフアイコンは、装備または霊器によるものです。
    </p>
    <p>
      レトゥムのスキルページにある近距離の英雄についての説明には、<DuelItemName
        name="viridian-reach"
      />という例外があります。この霊器の効果を受けた英雄は移動できなくなるため、近距離の英雄でも敵に近づかず、その場から攻撃します。
    </p>
  </DuelSkillPart>
</template>
