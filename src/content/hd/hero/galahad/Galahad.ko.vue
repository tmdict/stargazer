<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="galahad" slot-key="awakening" name="각성의 힘">
    <p>
      명예의 결투에서는 아군 아티팩트가 주는 버프가 멀린이 시전한 버프로 취급되므로 갈라하드가 안정
      상태에 들어갑니다. 안정 상태에서는 강제로 이동되지 않으며, 예를 들어
      <GuideHeroName slug="nara" />의 망령의 사슬에 끌려가지 않습니다.
    </p>
    <p>다음 아티팩트가 갈라하드를 안정 상태로 만듭니다:</p>
    <ul class="duel-items">
      <li>
        <DuelItemName name="fragrant-bag" />
      </li>
      <li>
        <DuelItemName name="art-of-ruling" />
        <span class="reading-meta">(1레벨에서는 가장 앞의 영웅일 때만)</span>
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
        <span class="reading-meta">(가장 뒤의 영웅일 때만)</span>
      </li>
      <li>
        <DuelItemName name="lithe-larkspur" />
      </li>
      <li>
        <DuelItemName name="celestial-call" />
        <span class="reading-meta">(가장 뒤의 영웅일 때만)</span>
      </li>
      <li>
        <DuelItemName name="abyssal-whispers" />
        <span class="reading-meta">(가장 뒤의 영웅일 때만)</span>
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
      능력치를 올리는 버프가 아니어도 됩니다. <DuelItemName name="crimson-gem" />,
      <DuelItemName name="lithe-larkspur" />, <DuelItemName name="celestial-call" />,
      <DuelItemName name="abyssal-whispers" />, <DuelItemName name="golden-blooms" />,
      <DuelItemName name="bone-scroll" />, <DuelItemName name="crystal-cell" />,
      <DuelItemName name="breeze-rider" />, <DuelItemName name="illusion-censer" />,
      <DuelItemName name="glowing-blossom" />의 다른 효과도 해당됩니다.
    </p>
  </DuelSkillPart>
</template>
