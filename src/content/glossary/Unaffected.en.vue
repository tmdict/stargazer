<script setup lang="ts">
import SkillRule from '@/components/skill/SkillRule.vue'
</script>

<template>
  <SkillRule name="What it blocks">
    <p>Unaffected blocks more than control effects, and still not every harmful effect.</p>
    <p>
      It can also block displacement, reductions of Movement Speed, Haste and ATK SPD, and the loss
      of Energy. When an enemy absorbs Energy from an unaffected unit, the unit loses none, but the
      enemy still gains it.
    </p>
    <p>
      It does not block other debuffs, the removal of buffs (a Haste buff included), or an effect
      that stops Ultimates from being cast.
    </p>
    <p>A skill can state that it ignores the state, as one boss's ATK SPD reduction does.</p>
  </SkillRule>
</template>
