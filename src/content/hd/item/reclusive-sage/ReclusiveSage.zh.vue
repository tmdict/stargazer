<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    在装备效果生效之前就处于霸体状态的英雄不会进入无法行动的状态，之后也就得不到它的增益：<GuideHeroName
      slug="lily-may"
    />、<GuideHeroName slug="viperian" />、<GuideHeroName slug="damian" />、<GuideHeroName
      slug="pang"
    />、<GuideHeroName slug="ludovic" />和<GuideHeroName slug="sonja" />。
  </p>
  <p>
    在装备效果之后获得的霸体状态会让装备者提前结束无法行动的状态，并保留增益。<GuideHeroName
      slug="ravion"
    />的任务牌可以做到这一点；<GuideHeroName
      slug="perseus"
    />在拥有两个或更多非永久增益时会进入霸体状态，同样可以做到。
  </p>
  <p>
    赋予霸体的灵器在装备之后生效，因此<DuelItemName name="bloodlust-cleaver" />、<DuelItemName
      name="lethal-elixir"
    />、<DuelItemName name="proud-greaves" />和<DuelItemName
      name="dead-tide-sail"
    />或许也能以同样的方式让装备者得到增益；通过体验卡上阵、能让前排进入霸体状态的<GuideHeroName
      slug="damian"
    />或许也可以。以上组合均未经测试。
  </p>
</template>
