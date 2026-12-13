<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import { gridStyles } from './HymnOfSacrifice.data'
</script>

<template>
  <p>
    The Sacrifice is defeated outright, which is neither damage nor HP loss.
    <DuelItemName name="hunting-armor" />, <DuelItemName name="bygone-cloak" /> and
    <DuelItemName name="survivor" /> do not stop it, and neither does being untargetable through
    <DuelItemName name="peers-call" /> or <DuelItemName name="reclusive-sage" />. Hero skills and
    equipment take effect before the artifact, so the Sacrifice still gives whatever comes before or
    at its death.
  </p>
  <p>
    Skills that still happen: <GuideHeroName slug="eironn" /> casts his opening Ultimate. The arena
    of <GuideHeroName slug="mikola" /> stays. <GuideHeroName slug="thador" /> gives Energy to the
    hero behind him. <GuideHeroName slug="lily-may" /> interrupts the opening Ultimate of an enemy
    <GuideHeroName slug="eironn" />. <GuideHeroName slug="perseus" /> gives his area buff, which is
    enough for an enhanced opening Rainstorm Ballet and for <GuideHeroName slug="silven" />, and as
    a Trial Card hero he also becomes unaffected and deals his true damage.
    <GuideHeroName slug="valka" /> gives her ATK SPD buff. <GuideHeroName slug="cyran" /> seals the
    enemy's artifact. <GuideHeroName slug="nerion" /> drowns his opening target.
    <GuideHeroName slug="peggy" /> summons her guards. <GuideHeroName slug="kordan" /> casts his
    opening Ultimate and leaves his hunting circle only on Map V, placed next to an enemy.
  </p>
  <p>
    Equipment on the Sacrifice that still works. For the ally behind:
    <DuelItemName name="silent-helmet" />, <DuelItemName name="gale-glorifier" />,
    <DuelItemName name="instructor" />, <DuelItemName name="blossom-light" />,
    <DuelItemName name="ancestral-blessing" />, <DuelItemName name="instruction-medal" /> and
    <DuelItemName name="pioneers-choice" />. On its death: <DuelItemName name="frost-emblem" />,
    <DuelItemName name="violet-horn" /> and <DuelItemName name="heroic-spirit" />. For the whole
    team: <DuelItemName name="decaying-ring" />, <DuelItemName name="grandmaster-crown" />,
    <DuelItemName name="grandmaster-emblem" /> and <DuelItemName name="concealer" />.
  </p>
  <p>
    The other allies gain 20% of the Sacrifice's basic stats, so equipment that raises those stats
    raises the gain: <DuelItemName name="mask-of-fury" />, <DuelItemName name="night-raven" />,
    <DuelItemName name="sword-of-justice" />, <DuelItemName name="peers-call" /> and
    <DuelItemName name="grandmaster-crown" />.
  </p>
  <p>
    Some heroes come back. <GuideHeroName slug="saida" /> uses up a seed to revive.
    <GuideHeroName slug="athalia" /> stays as her lance. <GuideHeroName slug="berial" /> hides in a
    shadow for 10s and revives if an enemy falls in that time.
    <GuideHeroName slug="talene" /> revives. How <GuideHeroName slug="thoran" /> behaves is not
    confirmed.
  </p>
  <p>
    <GuideHeroName slug="shadewing" /> takes 10% HP from the ally his Enhance Force picks. Picking
    the Sacrifice turns HP that would be lost anyway into his buffs.
  </p>
  <p>
    On Map V the two sides' tiles can touch. A Sacrifice placed in front of an enemy
    <GuideHeroName slug="kordan" /> who stands frontmost draws his opening Ultimate.
  </p>
  <GridSnippet :grid-style="gridStyles.mapV" />
  <p>
    An enemy lost to the other side's own Hymn counts as a defeated enemy, so it can set off effects
    such as <DuelItemName name="inspiring-horn" />. Your own Sacrifice is not an enemy defeat for
    you. If <GuideHeroName slug="silvina" /> has marked the Sacrifice, its death can set off her
    fear, so keep it away from allies. She mostly marks the back row, so the Sacrifice is not always
    her target.
  </p>
  <p>
    Its block of a fatal blow stacks with <DuelItemName name="hunting-armor" /> and
    <DuelItemName name="survivor" />. For <GuideHeroName slug="brutus" /> the order is his own
    Indomitable, then <DuelItemName name="hunting-armor" /> and <DuelItemName name="survivor" />,
    then the Hymn.
  </p>
</template>
