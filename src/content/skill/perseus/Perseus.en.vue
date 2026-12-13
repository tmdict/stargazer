<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Perseus.data'
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet title-key="temp-buff">
        <p>
          The fertile ground's ATK and DEF bonuses are a temporary buff for allies standing on it.
        </p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="temp-buff" body-key="temp-buff-definition">
        <p>
          To trigger the effect at Divine Grace Lv. 3, buffs from two different allies must be
          active at the same time.
        </p>
      </SkillSnippet>
    </template>
    <template #ultimate>
      <SkillSnippet title-key="interaction">
        <p>
          When an enemy stands on the tile right in front of Perseus as a battle starts, he makes
          one normal attack before his ultimate, even with the Energy to cast at once. This includes
          a unit summoned onto that tile at the start of the battle, such as one of Peggy's
          soldiers.
        </p>
        <p>
          On Map V the two sides' tiles touch: tile 18 faces tile 25, and tile 21 faces tile 28. An
          enemy can stand right in front of a Perseus placed on one of them.
        </p>
        <GridSnippet :grid-style="gridStyles.mapV" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
