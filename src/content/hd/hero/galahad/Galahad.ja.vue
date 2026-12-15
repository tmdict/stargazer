<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="galahad" slot-key="awakening" name="覚醒の力">
    <p>
      味方の霊器によるバフはマーリンによるバフとして扱われるため、ガラハッドは安定状態になります。
    </p>
    <p>次の霊器で、ガラハッドは安定状態になります。</p>
    <ul class="duel-items">
      <li>
        <DuelItemName name="fragrant-bag" />
      </li>
      <li>
        <DuelItemName name="art-of-ruling" />
        <span class="reading-meta">（Lv.1ではガラハッドが最も前にいる場合のみ）</span>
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
        <span class="reading-meta">（ガラハッドが最も後ろにいる場合のみ）</span>
      </li>
      <li>
        <DuelItemName name="lithe-larkspur" />
      </li>
      <li>
        <DuelItemName name="celestial-call" />
        <span class="reading-meta">（ガラハッドが最も後ろにいる場合のみ）</span>
      </li>
      <li>
        <DuelItemName name="abyssal-whispers" />
        <span class="reading-meta">（ガラハッドが最も後ろにいる場合のみ）</span>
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
      バフはステータスを上げるものでなくてもかまいません。<DuelItemName
        name="crimson-gem"
      />、<DuelItemName name="lithe-larkspur" />、<DuelItemName
        name="celestial-call"
      />、<DuelItemName name="abyssal-whispers" />、<DuelItemName
        name="golden-blooms"
      />、<DuelItemName name="bone-scroll" />、<DuelItemName name="crystal-cell" />、<DuelItemName
        name="breeze-rider"
      />、<DuelItemName name="illusion-censer" />、<DuelItemName
        name="glowing-blossom"
      />のステータス上昇以外の効果も、バフとして数えられます。
    </p>
  </DuelSkillPart>
</template>
