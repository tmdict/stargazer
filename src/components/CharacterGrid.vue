<!-- The list of hero icons that the pages share. Owns the list's inset. The top
     one adds to the host panel's row gap, so the heroes sit further below the
     filters than the control rows sit from each other. -->
<template>
  <div class="fill-grid character-grid">
    <slot />
  </div>
</template>

<style scoped>
/* An icon fills its cell, but grows by a fifth at most: where few fit, the cells
   take the rest. Its ring is drawn outside it, in the gap. */
.character-grid {
  --cell-min: var(--hero-icon-size);
  --hero-icon-width: min(100%, var(--hero-icon-size) * 1.2);

  gap: var(--spacing-lg);
  align-content: start;
  padding: var(--spacing-md) var(--spacing-lg) var(--spacing-lg);
}

/* The cells reach the edges of the controls above, so the rings have to fit
   inside them. Only the sides give up gap for it: the rows keep theirs. */
@media (max-width: 768px) {
  .character-grid {
    --cell-min: calc(var(--hero-icon-size) + 10px);
    --hero-icon-width: min(100% - 10px, var(--hero-icon-size) * 1.2);

    gap: var(--spacing-lg) var(--spacing-xs);
    padding: 0 var(--phone-control-edge) var(--spacing-md);
  }
}

/* The cell floor sets how many fit: 5 up to 363px, 6 up to 421px, 7 up to
   479px. */
@media (max-width: 480px) {
  .character-grid {
    --cell-min: var(--hero-icon-size);
    --hero-icon-width: calc(100% - 4px);

    gap: var(--spacing-sm);
  }
}
</style>
