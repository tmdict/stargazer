<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="peggy" slot-key="ultimate" name="ホラ貝の角笛">
    <p>
      「王家の衛兵」は霊器の効果が発動する前からフィールドにいるため、多くの霊器の効果は衛兵にも及びます。衛兵は<DuelItemName
        name="inspiring-horn"
      />、<DuelItemName name="fragrant-bag" />、<DuelItemName name="crimson-gem" />、<DuelItemName
        name="luxurious-sachet"
      />、<DuelItemName name="relic-shard" />、<DuelItemName
        name="illusion-censer"
      />、<DuelItemName name="crystal-cell" />のバフを受け、敵の<DuelItemName
        name="gruglin-mask"
      />と<DuelItemName name="illusion-censer" />の効果も受けます。
    </p>
    <p>
      衛兵は、<DuelItemName name="art-of-ruling" />と<DuelItemName
        name="crystal-cell"
      />では最も前にいるユニットとして、<DuelItemName name="celestial-call" />、<DuelItemName
        name="abyssal-whispers"
      />、<DuelItemName
        name="viridian-reach"
      />では最も後ろにいるユニットとして扱われることがあります。ペギーが攻撃側のときは、<DuelItemName
        name="swifty-book"
      />、<DuelItemName name="lucky-cage" />、<DuelItemName name="hunters-spear" />、<DuelItemName
        name="flame-orb"
      />の対象に衛兵が選ばれることもあります。
    </p>
    <p>
      衛兵は、<DuelItemName name="swordheart-oathstone" />、<DuelItemName
        name="unity-pompom"
      />、<DuelItemName name="hymn-of-sacrifice" />、<DuelItemName
        name="proud-greaves"
      />、<DuelItemName name="astral-rain" />、<DuelItemName name="golden-blooms" />、<DuelItemName
        name="pure-nectar"
      />、<DuelItemName name="sacred-wings" />、<DuelItemName name="crystal-dew" />、<DuelItemName
        name="fortune-touch"
      />の効果を一切受けません。<DuelItemName name="art-of-ruling" />と<DuelItemName
        name="lightbearer-badge"
      />の速度バフも受けません。また、衛兵が撃破されても、敵の<DuelItemName
        name="inspiring-horn"
      />は発動せず、味方の<DuelItemName name="fragrant-bag" />の効果も消失しません。
    </p>
    <p>
      衛兵に効果が及ばない装備は、<DuelItemName name="decaying-ring" />、<DuelItemName
        name="bone-amulet"
      />、<DuelItemName name="stalwart-helmet" />、<DuelItemName
        name="frost-walker"
      />、<DuelItemName
        name="coexistence"
      />です。ペギーが自身の装備で得たステータスを引き継ぐのは、戦闘開始時に召喚された衛兵だけです。
    </p>
    <p>
      <DuelItemName
        name="concealer"
      />を装着したペギーは点対称の位置にあるマスへ瞬間移動しますが、衛兵はペギーが配置されたマスの周囲に出現します。
    </p>
  </DuelSkillPart>
</template>
