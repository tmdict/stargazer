<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    装備の効果が発動するより前にスーパーアーマー状態になっている英雄は、この装備の行動不能状態にならず、その後のバフも得られません。該当するのは<GuideHeroName
      slug="lily-may"
    />、<GuideHeroName slug="viperian" />、<GuideHeroName slug="damian" />、<GuideHeroName
      slug="pang"
    />、<GuideHeroName slug="ludovic" />、<GuideHeroName slug="sonja" />です。
  </p>
  <p>
    装備の効果が発動した後にスーパーアーマー状態になると、行動不能状態が早めに解除され、装着者はバフもそのまま得られます。<GuideHeroName
      slug="ravion"
    />の任務カードがその例です。非永続バフを2つ以上受けているとスーパーアーマー状態になる<GuideHeroName
      slug="perseus"
    />も同様です。
  </p>
  <p>
    英雄をスーパーアーマー状態にする霊器は装備より後に効果が発動するため、<DuelItemName
      name="bloodlust-cleaver"
    />、<DuelItemName name="lethal-elixir" />、<DuelItemName name="proud-greaves" />、<DuelItemName
      name="dead-tide-sail"
    />でも同じようにバフを得られる可能性があります。前列をスーパーアーマー状態にする体験カードの<GuideHeroName
      slug="damian"
    />がいる場合も同様かもしれません。いずれも未検証です。
  </p>
</template>
