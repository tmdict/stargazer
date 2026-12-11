<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="galahad" slot-key="awakening" name="觉醒之力">
    <p>
      在荣誉对决中，己方灵器施加的增益视为梅林施加的增益，因此会让加拉哈德进入稳定状态。处于稳定状态时她不会被强制移动，例如不会被<GuideHeroName
        slug="nara"
      />的“铁索勾魂”拉走。
    </p>
    <p>以下灵器会让她进入稳定状态：</p>
    <ul class="duel-items">
      <li>
        <DuelItemName name="fragrant-bag" />
      </li>
      <li>
        <DuelItemName name="art-of-ruling" />
        <span class="reading-meta">（1级时仅限最靠前的英雄）</span>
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
        <span class="reading-meta">（仅限最靠后的英雄）</span>
      </li>
      <li>
        <DuelItemName name="lithe-larkspur" />
      </li>
      <li>
        <DuelItemName name="celestial-call" />
        <span class="reading-meta">（仅限最靠后的英雄）</span>
      </li>
      <li>
        <DuelItemName name="abyssal-whispers" />
        <span class="reading-meta">（仅限最靠后的英雄）</span>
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
      增益不必是属性提升，<DuelItemName name="crimson-gem" />、<DuelItemName
        name="lithe-larkspur"
      />、<DuelItemName name="celestial-call" />、<DuelItemName
        name="abyssal-whispers"
      />、<DuelItemName name="golden-blooms" />、<DuelItemName name="bone-scroll" />、<DuelItemName
        name="crystal-cell"
      />、<DuelItemName name="breeze-rider" />、<DuelItemName
        name="illusion-censer"
      />和<DuelItemName name="glowing-blossom" />的其他效果同样有效。
    </p>
  </DuelSkillPart>
</template>
