<script setup lang="ts">
import SkillRule from '@/components/skill/SkillRule.vue'
</script>

<template>
  <SkillRule name="Opening invincibility">
    <p>
      A state that makes a hero invincible or untargetable from the start of a battle begins at one
      of two moments:
    </p>
    <ul>
      <li>
        <strong>Before any unit acts</strong>, as with Zorya or Damian: the hero is already
        protected when enemies take their first actions.
      </li>
      <li>
        <strong>With the hero's own first action</strong>, as with Shadewing or Evie: an enemy that
        acts earlier can still reach them.
      </li>
    </ul>
  </SkillRule>
</template>
