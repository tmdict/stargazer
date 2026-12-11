<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="galahad" slot-key="awakening" name="Enhance Force">
    <p>
      In Honor Duel a buff from the side's artifact counts as one of Merlin's buffs, so it makes
      Galahad steadfast. While she is steadfast she cannot be moved against her will, for example by
      <GuideHeroName slug="nara" />'s Phantom Chains.
    </p>
    <p>These artifacts make her steadfast:</p>
    <ul class="duel-items">
      <li>
        <DuelItemName name="fragrant-bag" />
      </li>
      <li>
        <DuelItemName name="art-of-ruling" />
        <span class="reading-meta">(at level 1, only as the frontmost hero)</span>
      </li>
      <li>
        <DuelItemName name="witchfire-bone" />
      </li>
      <li>
        <DuelItemName name="unity-pompom" />
      </li>
      <li>
        <DuelItemName name="sacred-wings" />
      </li>
      <li>
        <DuelItemName name="crystal-cell" />
      </li>
      <li>
        <DuelItemName name="crystal-dew" />
      </li>
      <li>
        <DuelItemName name="crimson-gem" />
      </li>
      <li>
        <DuelItemName name="proud-greaves" />
        <span class="reading-meta">(only as the rearmost hero)</span>
      </li>
      <li>
        <DuelItemName name="lithe-larkspur" />
      </li>
      <li>
        <DuelItemName name="celestial-call" />
        <span class="reading-meta">(only as the rearmost hero)</span>
      </li>
      <li>
        <DuelItemName name="abyssal-whispers" />
        <span class="reading-meta">(only as the rearmost hero)</span>
      </li>
      <li>
        <DuelItemName name="golden-blooms" />
      </li>
      <li>
        <DuelItemName name="bone-scroll" />
      </li>
      <li>
        <DuelItemName name="illusion-censer" />
      </li>
      <li>
        <DuelItemName name="glowing-blossom" />
      </li>
      <li>
        <DuelItemName name="surging-radiance" />
      </li>
      <li>
        <DuelItemName name="fortune-touch" />
      </li>
      <li>
        <DuelItemName name="hymn-of-sacrifice" />
      </li>
      <li>
        <DuelItemName name="breeze-rider" />
      </li>
    </ul>
    <p>
      The buff does not have to raise a stat. The other effects of
      <DuelItemName name="crimson-gem" />, <DuelItemName name="lithe-larkspur" />,
      <DuelItemName name="celestial-call" />, <DuelItemName name="abyssal-whispers" />,
      <DuelItemName name="golden-blooms" />, <DuelItemName name="bone-scroll" />,
      <DuelItemName name="crystal-cell" />, <DuelItemName name="breeze-rider" />,
      <DuelItemName name="illusion-censer" /> and <DuelItemName name="glowing-blossom" /> count too.
    </p>
  </DuelSkillPart>
</template>
