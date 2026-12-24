/* A hero's notes: the optional commentary at
 * src/content/skill/<slug>/<HeroName>.vue, one lazy chunk per hero that holds
 * the layout and its words in every skill text locale. A skill page shows its
 * notes in the first render, as the pre-rendered page has them, so the skill
 * route's guard warms them and the reader reads them synchronously. */

import { shallowReactive, type Component } from 'vue'

import { formatToCamelCase } from '@/utils/nameFormatting'

const modules = import.meta.glob<{ default: Component }>('@/content/skill/*/*.vue')
const warmed = shallowReactive(new Map<string, Component>())
const loading = new Map<string, Promise<void>>()

/** Fetches a hero's notes; resolves at once when they are warm or the hero has
 * none. */
export function loadSkillNotes(slug: string): Promise<void> {
  const loader = modules[`/src/content/skill/${slug}/${formatToCamelCase(slug)}.vue`]
  if (!loader || warmed.has(slug)) return Promise.resolve()
  let promise = loading.get(slug)
  if (!promise) {
    promise = loader()
      .then((module) => {
        warmed.set(slug, module.default)
      })
      .finally(() => loading.delete(slug))
    loading.set(slug, promise)
  }
  return promise
}

/** Sync read of a hero's notes; null until warmed. */
export function getSkillNotes(slug: string): Component | null {
  return warmed.get(slug) ?? null
}
