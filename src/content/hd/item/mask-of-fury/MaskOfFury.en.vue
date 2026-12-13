<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    Against <DuelItemName name="deadly-storm" />: the mask deals more per hit in every case. Over a
    long fight <DuelItemName name="deadly-storm" /> deals more when the attacker's ATK is above or
    near the target's DEF, and the mask deals more when the DEF is far higher. This comes from a
    calculation on an assumed damage formula, with Energy and how often skills are used left out.
  </p>
  <p>
    The mask shows two icons, one for its ATK and one for its Haste reduction. A hero who is
    unaffected before equipment takes effect shows no Haste icon: <GuideHeroName slug="pang" />,
    <GuideHeroName slug="cyran" />, <GuideHeroName slug="lily-may" />,
    <GuideHeroName slug="damian" /> and <GuideHeroName slug="ravion" />, and
    <GuideHeroName slug="shakir" /> when <GuideHeroName slug="thador" /> powers his opening
    Ultimate. A hero whom an artifact makes unaffected still shows it, because artifacts take effect
    after equipment: <GuideHeroName slug="brutus" /> with <DuelItemName name="bloodlust-cleaver" />,
    <GuideHeroName slug="smokey-meerky" /> with <DuelItemName name="lethal-elixir" />, and a hero in
    the back with <DuelItemName name="proud-greaves" />. With <DuelItemName name="verdant-shoot" />,
    <GuideHeroName slug="pang" /> may show no Haste icon even after his unaffected state seems to
    have ended; the reason is not confirmed.
  </p>
  <p>
    A missing icon does not mean the penalty is gone. <GuideHeroName slug="lily-may" /> with the
    mask attacks clearly slower than without it, and a test with
    <GuideHeroName slug="bonnie" /> showed the same attack speed with the icon and without. The
    mask's red aura still shows as well: an aura and an icon are separate signs. With
    <DuelItemName name="misery-lamp" />, Mr. Carlyle can likewise show the glow of a stat increase
    without its icons.
  </p>
</template>
