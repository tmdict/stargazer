<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="cyran" slot-key="ex" name="闇の残響">
    <p>
      敵のマーリンに沈黙を付与すると、敵の霊器が封印されます。封印による影響は霊器によって異なります。
    </p>
    <p>次の霊器は封印できません。</p>
    <ul class="duel-items">
      <li>
        <DuelItemName name="bloodlust-cleaver" />
      </li>
      <li>
        <DuelItemName name="lethal-elixir" />
      </li>
      <li>
        <DuelItemName name="pale-crown" />
      </li>
      <li>
        <DuelItemName name="bone-crushers" />
      </li>
      <li>
        <DuelItemName name="vanguard-axe" />
      </li>
      <li>
        <DuelItemName name="eclipsed-bow" />
      </li>
      <li>
        <DuelItemName name="dead-tide-amulet" />
      </li>
      <li>
        <DuelItemName name="velvet-decay" />
      </li>
      <li>
        <DuelItemName name="bone-scroll" />
      </li>
    </ul>
    <p>
      次の霊器は封印されます。封印が解けると、その時点で生存している英雄をもとに発動条件が改めて判定されます。
    </p>
    <ul class="duel-items">
      <li>
        <DuelItemName name="unity-pompom" />
      </li>
      <li>
        <DuelItemName name="sacred-wings" />
      </li>
      <li>
        <DuelItemName name="witchfire-bone" />
      </li>
      <li>
        <DuelItemName name="dead-tide-sail" />
      </li>
      <li>
        <DuelItemName name="essail-tome" />
      </li>
      <li>
        <DuelItemName name="rustport-anchor" />
      </li>
      <li>
        <DuelItemName name="lightbearer-badge" />
      </li>
      <li>
        <DuelItemName name="obsidian-earring" />
      </li>
      <li>
        <DuelItemName name="astra-shine" />
      </li>
      <li>
        <DuelItemName name="bloodmoon-menace" />
      </li>
    </ul>
    <p>
      次の霊器は封印されます。封印が解けると、配置時にその霊器が対象とする位置にいた英雄にバフが付与されます。その英雄が封印中に撃破されていた場合は、元の配置で次に最も前または最も後ろにいた英雄に付与されます。
    </p>
    <ul class="duel-items">
      <li>
        <DuelItemName name="art-of-ruling" />
      </li>
      <li>
        <DuelItemName name="hymn-of-sacrifice" />
      </li>
      <li>
        <DuelItemName name="proud-greaves" />
      </li>
      <li>
        <DuelItemName name="crystal-cell" />
      </li>
      <li>
        <DuelItemName name="celestial-call" />
      </li>
      <li>
        <DuelItemName name="abyssal-whispers" />
      </li>
    </ul>
    <p>そのほかの霊器は封印され、封印が解けた後は通常どおり機能します。</p>
    <p class="reading-secondary">
      <DuelItemName
        name="relic-shard"
      />は、封印が解ける少し前にブライトの味方英雄が全員撃破されていた場合でも、封印が解けた後に発動した例があります。そのため、メッセージや演出が表示されなくても、効果が発動しなかったとは限りません。
    </p>
  </DuelSkillPart>
</template>
