<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="cyran" slot-key="ex" name="邃黯回响">
    <p>在荣誉对决中，对梅林的沉默会封印敌方的灵器。封印的效果因灵器而异。</p>
    <p>以下灵器无法被封印：</p>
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
    </ul>
    <p>以下灵器可以被封印，封印结束后会根据当时存活的英雄重新判定其条件：</p>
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
      以下灵器可以被封印，封印结束后，增益会给予布阵时处于对应位置的英雄；若该英雄在封印期间被击败，则按原布阵顺延给下一名最靠前或最靠后的英雄：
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
    <p>其他灵器均可被封印，封印结束后正常生效。</p>
    <p class="reading-secondary">
      曾出现所有耀光友军在封印结束前不久被击败后，<DuelItemName
        name="relic-shard"
      />仍在封印结束后生效的情况，因此没有出现提示信息或施放动画并不能说明效果未生效。早期版本中<DuelItemName
        name="bone-scroll"
      />可在封印期间发动的例外似乎已不存在。
    </p>
  </DuelSkillPart>
</template>
