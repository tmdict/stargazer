<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <h2>同じ英雄が複数いる場合</h2>
  <p>
    体験カードを使うと、1つのチームに同じ英雄を2体以上出撃させられます。ただし、すべての効果が重複して発動するわけではありません。
  </p>
  <p>
    バフは、同じ英雄のうち最も前にいる1体だけが1回付与します。<GuideHeroName
      slug="perseus"
    />、<GuideHeroName slug="zandrok" />、<GuideHeroName
      slug="smokey-meerky"
    />のバフ、<GuideHeroName slug="ravion" />の任務カード、<GuideHeroName
      slug="valka"
    />の攻撃速度バフが該当します。もう1体いても、バフは上乗せされません。
  </p>
  <p>
    回復とシールドの付与は、それぞれの英雄が個別に行います。<GuideHeroName
      slug="smokey-meerky"
    />と<GuideHeroName slug="ludovic" />の回復、<GuideHeroName
      slug="antandra"
    />のシールドが該当します。
  </p>
  <p>
    同じ位置に重なった<GuideHeroName
      slug="velara"
    />の魔法陣は、1つ分として働くようです。速度の減少は1回分、毎秒の回復も1回分だけです。
  </p>
</template>
