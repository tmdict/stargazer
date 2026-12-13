<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Galahad.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="summon">
        <p>Galahad's shadow is considered a summon.</p>
      </SkillSnippet>
    </template>
    <template #skill2>
      <SkillSnippet title-key="interaction">
        <p>
          The HP the immobilized target loses is HP loss, not damage: shields, DEF and damage
          reduction do not lower it.
        </p>
        <p>
          The immobilize and the HP loss are separate effects. A target who resists the immobilize
          still loses the HP, for example Tilaya while her shield keeps her unaffected.
        </p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="guide-targeting">
        <p>
          Galahad looks for teammate characters starting from tiles adjacent to her and expanding
          outwards, prioritizing characters in the back. When multiple characters are in the same
          row, Galahad will prioritize the character to the right (lower hex ID):
        </p>
        <ul>
          <li>
            <strong>Ring 1:</strong> 6 tiles immediately adjacent, starting from rearmost row to
            frontmost row, and right to left (lower hex ID).
          </li>
          <li>
            <strong>Ring 2:</strong> 12 tiles at distance 2, starting from rearmost row to frontmost
            row, and right to left (lower hex ID).
          </li>
          <li>And so on...</li>
        </ul>
        <p>
          When on enemy team, Galahad prioritize teammates with the higher hex ID (180° rotation)
        </p>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>
          Galahad will only target main characters, skipping summons and clones such as Phraesto's
          clone or Elijah &amp; Lailah's Lailah (pink twin).
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="summon">
        <p>The marked ally's shadow is considered a summon.</p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet title-key="interaction">
        <p>
          Merlin's buffs include the buffs of the team's artifact. While she is steadfast, Galahad
          cannot be moved against her will, for example by Nara's Phantom Chains.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
