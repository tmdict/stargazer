<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="dot">
        <p>
          Continuous damage is the damage or HP loss dealt by a lasting debuff such as poison, burn
          or bleed. Repeated hits do not count as continuous damage just because they happen every
          second.
        </p>
        <p>
          The purple bar under an enemy's Energy bar shows their curse value, so it shows whether an
          effect counts.
        </p>
        <p>
          Effects that count include Shadewing's own Crimson Venom and the wound from Razor Talons,
          Mirael's Bone Sear, the ignite from Satrana's Ignite Passions, Bonnie's Aging, the HP loss
          from Aliceth's Aegis Wings, the burn from Gwyneth's Flare Arrow and Ludovic's Lifeweaver's
          Blooms.
        </p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="interaction">
        <p>
          Shadewing gains the ATK bonus, the Life Drain and the shield only if the drain takes HP
          from the ally in front of him. An ally who dodges it, or who cannot lose HP at that
          moment, gives him nothing, for example Scarlita, Damian or Lily May at the start of a
          battle. Silvina in front still gives him the buffs, because she leaves her tile only a
          moment after the battle starts.
        </p>
        <p>The Life Drain and ATK icons under Shadewing show whether the skill worked.</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
