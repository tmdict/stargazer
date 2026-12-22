<!-- Responsive wrap-grid of character icons shared by the arena
     picker (CharacterSelection) and the skills/guide hero list (SkillsSelection).
     Owns the grid's inset. The top one adds to the host panel's row gap, so
     the heroes sit further below the filters than the control rows sit from
     each other. -->
<template>
  <div class="character-grid">
    <slot />
  </div>
</template>

<style scoped>
.character-grid {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-lg);
  justify-content: flex-start;
  align-content: flex-start;
  padding: var(--spacing-md) var(--spacing-lg) var(--spacing-lg);
}

/* On a phone the icons stretch to fill the row, so both edges line up with the
   controls above. The cell floor sets how many fit: 5 at 360px, 6 at 390 to
   430px, 7 at 440px. An icon's ring takes up the rest of its cell. */
@media (max-width: 768px) {
  .character-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(50px, 1fr));
    gap: var(--spacing-sm);
    padding: 0 var(--phone-control-edge) var(--spacing-md);
  }

  .character-grid :deep(.portrait-frame) {
    width: calc(100% - 4px);
  }

  .character-grid :deep(.character-display) {
    width: 100%;
    height: auto;
    aspect-ratio: 1;
  }

  .character-grid :deep(.portrait) {
    width: calc(100% + 10px);
    height: auto;
    aspect-ratio: 1;
  }
}

@media (min-width: 481px) and (max-width: 768px) {
  .character-grid :deep(.portrait-frame) {
    width: calc(100% - 8px);
  }
}
</style>
