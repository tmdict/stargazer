<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="temp-buff">
        <p>
          Ruthless Rite's stat transfer is a temp buff. However, with Enhance Force it lasts until
          the battle ends and is no longer considered a temporary buff.
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          An enemy who is unaffected at the moment a circle awakens does not get its Haste
          reduction, and still does not get it once the state has ended, as long as they stay in the
          circle. An enemy who leaves the circle and enters it again does get the reduction.
        </p>
        <p>
          Ravion, who can be unaffected as a battle starts, and a hero who has just taken his
          Objective are examples. Lily May is unaffected at the start too, but Rainstorm Ballet
          carries her out of the circle and back in, so she gets the reduction.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
