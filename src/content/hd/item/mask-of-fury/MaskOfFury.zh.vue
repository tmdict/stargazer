<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    与<DuelItemName
      name="deadly-storm"
    />相比：这件面具在任何情况下单次伤害都更高。在持久战中，当攻击方的攻击力高于或接近目标的防御时，<DuelItemName
      name="deadly-storm"
    />的伤害更高；当防御远高于攻击力时，面具的伤害更高。这一结论基于假设的伤害公式计算得出，且未考虑能量和技能释放频率。
  </p>
  <p>
    面具会显示两个图标，一个代表攻击力提升，一个代表急速降低。在装备效果生效之前就处于霸体状态的英雄不会显示急速图标：<GuideHeroName
      slug="pang"
    />、<GuideHeroName slug="cyran" />、<GuideHeroName slug="lily-may" />、<GuideHeroName
      slug="damian"
    />和<GuideHeroName slug="ravion" />，以及由<GuideHeroName
      slug="thador"
    />供能在开场释放终极技能的<GuideHeroName
      slug="shakir"
    />。由灵器赋予霸体的英雄仍会显示该图标，因为灵器在装备之后生效：搭配<DuelItemName
      name="bloodlust-cleaver"
    />的<GuideHeroName slug="brutus" />、搭配<DuelItemName name="lethal-elixir" />的<GuideHeroName
      slug="smokey-meerky"
    />，以及受<DuelItemName name="proud-greaves" />影响的后排英雄。搭配<DuelItemName
      name="verdant-shoot"
    />时，<GuideHeroName slug="pang" />即使在霸体状态看似结束后也可能不显示急速图标，原因尚未确认。
  </p>
  <p>
    图标缺失并不代表惩罚消失。装备面具的<GuideHeroName
      slug="lily-may"
    />攻击明显比不装备时慢；用<GuideHeroName
      slug="bonnie"
    />进行的测试也显示，有无图标时攻击速度相同。面具的红色光环同样照常显示：光环和图标是两种独立的标识。搭配<DuelItemName
      name="misery-lamp"
    />时，卡莱尔先生同样可能显示属性提升的光效却没有对应图标。
  </p>
</template>
