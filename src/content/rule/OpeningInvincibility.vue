<script setup lang="ts">
import NoteText from '@/components/skill/NoteText.vue'
import SkillRule from '@/components/skill/SkillRule.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './OpeningInvincibility.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillRule :name="t('name')">
    <p>{{ t('two-moments') }}</p>
    <ul>
      <li><NoteText :text="t('before-any-unit')" /></li>
      <li><NoteText :text="t('first-action')" /></li>
    </ul>
  </SkillRule>
</template>
