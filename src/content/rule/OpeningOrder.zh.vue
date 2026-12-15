<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillRule from '@/components/skill/SkillRule.vue'
import { gridStyles } from './OpeningOrder.data'
</script>

<template>
  <SkillRule name="开场行动顺序">
    <p>
      战斗开始时，各单位依次进行首次行动：进攻方全员行动完毕后，防守方再行动；同一方内，从靠前的格子到靠后的格子依次行动。神器与灵器的效果在英雄首次行动之后才生效。
    </p>
    <p>
      具体顺序以格子ID为准：进攻方从ID最大的格子到最小的格子，随后防守方从ID最小的格子到最大的格子。下图以地图
      I 为例标出了这一顺序，进攻方位于左下。
    </p>
    <GridSnippet :grid-style="gridStyles.order" />
  </SkillRule>
</template>
