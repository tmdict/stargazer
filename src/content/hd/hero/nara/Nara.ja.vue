<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="nara" slot-key="skill2" name="クルーエルチェイン">
    <p>
      どちらのチームが先に行動するかによっては、<DuelItemName name="proud-greaves" />、<DuelItemName
        name="lethal-elixir"
      />、<DuelItemName name="bloodlust-cleaver" />、<DuelItemName
        name="dead-tide-sail"
      />のいずれかの効果を受けた英雄は、ナーラに引き寄せられません。霊器によって安定状態になった<GuideHeroName
        slug="galahad"
      />も同様です。<DuelItemName name="peers-call" />と<DuelItemName
        name="bygone-cloak"
      />があると、防衛側のナーラは別の敵を対象に選びます。攻撃側のナーラは対象を変えません。攻撃側のチーム全員が、防衛側のチームより先に行動するためです。
    </p>
    <p>
      <DuelItemName name="verdant-shoot" />の効果を受ける<GuideHeroName
        slug="pang"
      />は、ナーラが対象を選ぶ時点ではまだ自身の行動阻害無効が残っています。対象を選ぶのは、霊器の効果が発動する前だからです。<GuideHeroName
        slug="silvina"
      />の「イニシアチブ」は霊器の効果が発動した後に命中するため、そのスタンはパンに付与されることがあります。
    </p>
    <p>
      <DuelItemName name="lethal-elixir" />と<DuelItemName
        name="hymn-of-sacrifice"
      />も、ナーラに行動阻害効果を与えることで引き寄せを取り消すことがあります。発動時にスーパーアーマー状態になるナーラの引き寄せは、どちらの霊器でも取り消されません。スーパーアーマー状態は、霊器の効果が発動する前に始まるためです。
    </p>
    <p>
      グローリーマッチでは、覚醒の力Lv.2にはミシックランクが必要です。そのため、「クルーエルチェイン」の発動時にスーパーアーマー状態になるのも、引き寄せた敵の治癒とHP上限を下げられるのも、ミシックランクのナーラだけです。
    </p>
  </DuelSkillPart>
</template>
