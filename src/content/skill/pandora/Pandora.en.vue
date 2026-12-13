<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Pandora.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          The grid is organized into horizontal rows, with row 15 (hexes 44, 45) being the rearmost
          position for the enemy team, and row 1 (hexes 1, 2) being the rearmost for the ally team.
        </p>
        <p>
          Within the same row, leftmost (higher hex IDs) tiles are considered "further back" on the
          enemy side, while rightmost (lower hex IDs) tiles are "further back" on the ally side.
        </p>
        <p>The rearmost character is determined by their position on the hexagonal grid:</p>
        <ul>
          <li>
            <strong>Ally Team Pandora:</strong> Scans ally positions starting from the rearmost row,
            from right to left (lowest tile ID to highest), targeting the first teammate found.
          </li>
          <li>
            <strong>Enemy Team Pandora:</strong> Scans enemy positions in reverse order, from left
            to right (highest tile ID to lowest), targeting the first teammate found.
          </li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          Pandora takes her ally into the box before most buffs of the start of a battle are given.
          A buff given as the ally enters, for example Ravion's Objective or Zandrok's Rallying
          Roar, still reaches them. It starts counting when the ally comes out of the box, so it
          ends about 2 seconds later than it does for the rest of the team.
        </p>
        <p>
          An enemy's effect put on the ally as they enter starts counting when they come out too,
          for example the bewitched state from Mehira's Alluring Mirage.
        </p>
        <p>
          The ally in the box is still picked by Nerion's opening drowning, but not by Vala's notice
          or Bonnie's Aging.
        </p>
        <p>
          Reinier's Dynamic Balance still picks a hero who is in the box, as the ally or as the
          enemy of the switch, but does not move them. The other hero of the pair is still moved,
          and the hero in the box comes out where they went in.
        </p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet title-key="summon">
        <p>The box that remains after Pandora is defeated counts as a summon.</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
