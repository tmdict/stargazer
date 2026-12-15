<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    ミスター・カーライルは<GuideHeroName
      slug="cecia"
    />の装備を引き継ぎ、召喚ユニットでありながら、その一部を自身で発動させることができます。<GuideHeroName
      slug="cecia"
    />が<DuelItemName
      name="grandmaster-crown"
    />を装着していると、ミスター・カーライルは冠のボーナスを与える2体目の英雄として扱われます。ただし、これはすべての効果がミスター・カーライルを英雄として扱うという意味ではありません。
  </p>
  <p>
    ほかの味方が装着している<DuelItemName
      name="grandmaster-crown"
    />のボーナスは受けられません。ほかの味方の装備は、ミスター・カーライルが登場する前に対象を決めている可能性がありますが、原因は未確認です。
  </p>
  <p>
    この霊器があり、<GuideHeroName slug="cecia" />が<DuelItemName
      name="grandmaster-crown"
    />を装着している場合、セシアは自身の分の15%とミスター・カーライルの分の15%を合わせて30%を得ます。ミスター・カーライルは、自身の分の15%に加えてセシアが得た30%を引き継ぎ、合計45%を得ます。ほかのミシックランクの英雄は30%を得ます。この構成を<DuelItemName
      name="decaying-ring"
    />と比べるときは、この引き継ぎ分も計算に入れましょう。
  </p>
</template>
