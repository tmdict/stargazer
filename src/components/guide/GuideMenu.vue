<script setup lang="ts">
/* The top bar's Guide tab: the owner's link to the guide index, with a list
   of each guide page that opens on mouse hover. Touch screens keep the plain
   link. */

import { computed } from 'vue'
import { useRoute } from 'vue-router'

import DropdownSelect, { type DropdownItem } from '@/components/ui/DropdownSelect.vue'
import { PVP_SEASONS } from '@/content/pvp/seasons'
import {
  guidePath,
  HD_INTERACTIONS_PATH,
  HD_SHOP_PATH,
  HD_SHOP_PROBABILITY_PATH,
  SL_GENERATOR_PATH,
  WWW_PATH,
} from '@/lib/guide'
import { pvpReportHref } from '@/lib/pvp/summary'
import { useI18nStore } from '@/stores/i18n'
import { interpolate } from '@/utils/interpolate'

const i18n = useI18nStore()
const route = useRoute()

const BETA = { meta: 'BETA', metaColor: 'var(--color-warning)' }

const page = (key: string, label: string, to: string, tag?: typeof BETA): DropdownItem => ({
  key,
  label,
  ...tag,
  selected: route.name === key,
  to,
})

const section = (label: string, rows: DropdownItem[]): DropdownItem[] =>
  rows.map((row, at) => (at === 0 ? { ...row, section: label } : row))

const items = computed<DropdownItem[]>(() => [
  ...section(i18n.t('app.pvp'), [
    page('guide-sl', i18n.t('app.sl-title'), SL_GENERATOR_PATH, BETA),
    page('guide-www', i18n.t('app.www-title'), WWW_PATH),
    ...PVP_SEASONS.map(({ season, live }) => ({
      key: `report-${season}`,
      label: `${interpolate(i18n.t('app.season'), { n: season })} ${i18n.t('app.pvp-report')}`,
      ...(live && { meta: i18n.t('app.current-season'), metaColor: 'var(--color-accent)' }),
      selected: false,
      href: pvpReportHref(season, i18n.currentLocale),
    })),
  ]),
  ...section(i18n.t('app.honor-duel'), [
    page('guide-hd-shop', i18n.t('app.shop-title-short'), HD_SHOP_PATH, BETA),
    page(
      'guide-hd-shop-probability',
      i18n.t('app.shop-probability-title-short'),
      HD_SHOP_PROBABILITY_PATH,
    ),
    page(
      'guide-hd-interactions',
      i18n.t('app.duel-interactions-title-short'),
      HD_INTERACTIONS_PATH,
    ),
  ]),
  ...section(i18n.t('app.general'), [
    page('guide-upgrades', i18n.t('app.upgrades'), guidePath('upgrades')),
    page('guide-factions', i18n.t('app.faction-bonus'), guidePath('factions')),
    page('guide-damage', i18n.t('app.damage-types'), guidePath('damage')),
    page('guide-glossary', i18n.t('app.glossary'), guidePath('glossary')),
    page('guide-mechanics', i18n.t('app.mechanics'), guidePath('mechanics')),
  ]),
])
</script>

<template>
  <DropdownSelect variant="nav" :label="i18n.t('app.guide')" :items>
    <template #trigger>
      <slot />
    </template>
  </DropdownSelect>
</template>
