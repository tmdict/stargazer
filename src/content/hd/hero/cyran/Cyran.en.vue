<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="cyran" slot-key="ex" name="Mystic Recollection">
    <p>
      In Honor Duel the silence on Merlin seals the enemy side's artifact. What the seal does
      depends on the artifact.
    </p>
    <p>These cannot be sealed:</p>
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
    <p>
      These are sealed, and when the seal ends their conditions are checked again against the heroes
      alive at that moment:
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
      These are sealed, and when the seal ends their buff goes to the hero who stood in that
      position at placement. If that hero was defeated during the seal, it goes to the next
      frontmost or rearmost hero by the original placement:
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
    <p>Every other artifact is sealed and works normally once the seal ends.</p>
    <p class="reading-secondary">
      <DuelItemName name="relic-shard" /> has taken effect after the seal ended even when every
      Lightbearer ally had been defeated shortly before, so a missing message or animation does not
      prove that an effect failed. An older exception,
      <DuelItemName name="bone-scroll" /> activating during the seal, appears to be gone.
    </p>
  </DuelSkillPart>
</template>
