<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    卡莱尔先生继承<GuideHeroName
      slug="cecia"
    />的装备，虽然是召唤物，却能自己触发其中一些装备效果。<GuideHeroName
      slug="cecia"
    />装备<DuelItemName
      name="grandmaster-crown"
    />时，他会被算作第二名提供该加成的英雄。这并不说明所有效果都把他当作英雄。
  </p>
  <p>
    他不会获得其他友军所装备的<DuelItemName
      name="grandmaster-crown"
    />的加成。其他友军的装备可能在他登场之前就已选定对象，具体原因尚未确认。
  </p>
  <p>
    <GuideHeroName slug="cecia" />同时拥有冥灯和<DuelItemName
      name="grandmaster-crown"
    />时：她获得30%，其中15%来自自己，15%来自卡莱尔先生。卡莱尔先生获得45%，其中15%来自自己，另外30%继承自她获得的加成。其他神话品阶的英雄获得30%。与<DuelItemName
      name="decaying-ring"
    />比较时，应把这部分继承算进去。
  </p>
</template>
