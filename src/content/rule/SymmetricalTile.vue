<script setup lang="ts">
import SkillRule from '@/components/skill/SkillRule.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './SymmetricalTile.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillRule :name="t('name')">
    <p>{{ t('description') }}</p>
  </SkillRule>
</template>
