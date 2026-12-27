import { computed, inject, onUnmounted, type InjectionKey, type Ref } from 'vue'
import { useHead } from '@unhead/vue'

import {
  guidePath,
  HD_INTERACTIONS_PATH,
  HD_SHOP_PATH,
  HD_SHOP_PROBABILITY_PATH,
  SL_GENERATOR_PATH,
  SL_LISTS_PATH,
  SL_RULES_PATH,
  WWW_PATH,
  type GuidePage,
} from '@/lib/guide'
import { helpPath } from '@/lib/help'
import { PRIVACY_PATH, SITE_ORIGIN } from '@/lib/site'
import { skillKindPath, type SkillKind } from '@/lib/skillKinds'
import { skillPath } from '@/lib/skillPath'
import { APP_LOCALES, SKILL_LOCALES, type AppLocale, type SkillLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { loadCharacterImages } from '@/utils/imageLoader'
import { loadAppLocales, loadCharacterLocales } from '@/utils/localeLoader'
import { heroDisplayName } from '@/utils/skillLabels'

/** Provide(true) when rendering skill content inside a modal to suppress page-level meta writes. */
export const ContentInModalKey: InjectionKey<boolean> = Symbol('ContentInModal')

const ORIGIN = SITE_ORIGIN
const BASE_KEYWORDS = [
  'AFK Journey',
  'AFKJ',
  '剑与远征启程',
  '剑与远征',
  'AFK: 새로운 여정',
  'AFKジャーニー',
]

// A tab title leads with the page's own name, which is all a narrow tab shows,
// then names the game with the part of the site the page sits in, then the site.
export const tabTitle = (name: string, section?: string): string =>
  [name, section, 'Stargazer'].filter(Boolean).join(' | ')

type Section = 'game' | 'guide' | 'pvp' | 'duel'

const SECTIONS: Record<Section, Record<AppLocale, string>> = {
  game: { en: 'AFK Journey', zh: '剑与远征启程', ko: 'AFK: 새로운 여정', ja: 'AFKジャーニー' },
  guide: {
    en: 'AFK Journey Guide',
    zh: '剑与远征启程攻略',
    ko: 'AFK: 새로운 여정 가이드',
    ja: 'AFKジャーニー攻略',
  },
  pvp: {
    en: 'AFK Journey PvP',
    zh: '剑与远征启程PvP',
    ko: 'AFK: 새로운 여정 PvP',
    ja: 'AFKジャーニー PvP',
  },
  duel: {
    en: 'AFK Journey Honor Duel',
    zh: '剑与远征启程荣誉对决',
    ko: 'AFK: 새로운 여정 명예의 결투',
    ja: 'AFKジャーニー グローリーマッチ',
  },
}

const SKILLS_SECTION: Record<SkillLocale, string> = {
  en: 'AFK Journey Skills',
  zh: '剑与远征启程技能',
  'zh-tw': '劍與遠征啟程技能',
  ko: 'AFK: 새로운 여정 스킬',
  ja: 'AFKジャーニー スキル',
  fr: 'Compétences AFK Journey',
  de: 'AFK Journey Fertigkeiten',
  es: 'Habilidades de AFK Journey',
  pt: 'Habilidades de AFK Journey',
  it: 'Abilità di AFK Journey',
  ru: 'Умения AFK Journey',
  th: 'สกิล AFK Journey',
  vi: 'Kỹ năng AFK Journey',
  id: 'Skill AFK Journey',
  tr: 'AFK Journey Yetenekleri',
  pl: 'Zdolności AFK Journey',
}

// The head of a page of skill text, which exists once per skill-text language.
// Runs on both SSG and the client, so a move to another page or language in the
// SPA rewrites the head: the page's content is remounted for each. The meta
// description is set separately at build time from page content
// (extractContentDescription in vite.config.ts), so it is not written here.
function setupSkillTextMeta({
  title,
  keywords,
  image,
  locale,
  pathIn,
}: {
  title: string
  keywords: (string | undefined)[]
  image?: string
  locale: SkillLocale
  pathIn: (locale: SkillLocale) => string
}): void {
  // The content locale owns <html lang> here; the store override keeps chrome
  // flips (setLocale/initializeLocale) from stomping it.
  const i18n = useI18nStore()
  const token = i18n.setHtmlLangOverride(locale)
  onUnmounted(() => i18n.clearHtmlLangOverride(token))

  useHead({
    title: tabTitle(title, SKILLS_SECTION[locale]),
    meta: [
      {
        name: 'keywords',
        content: [...new Set([...BASE_KEYWORDS, ...keywords, title].filter(Boolean))].join(', '),
      },
      { property: 'og:title', content: title },
      // Absolute URL for crawlers; without a picture the default og:image applies.
      ...(image
        ? [
            { property: 'og:image', content: `${ORIGIN}${image}` },
            { property: 'og:image:alt', content: title },
          ]
        : []),
      { property: 'og:url', content: `${ORIGIN}${pathIn(locale)}` },
    ],
    link: [
      { rel: 'canonical', href: `${ORIGIN}${pathIn(locale)}` },
      // Every page exists in all 16 languages, or the build stops, so the
      // alternate set is reciprocal.
      ...SKILL_LOCALES.map(({ code }) => ({
        rel: 'alternate' as const,
        hreflang: code,
        href: `${ORIGIN}${pathIn(code)}`,
      })),
      { rel: 'alternate', hreflang: 'x-default', href: `${ORIGIN}${pathIn('en')}` },
    ],
  })
}

/** A hero's page; skipped when embedded in a modal, so the popup doesn't mutate
 * the host page. */
export function setupSkillContentMeta(name: string, locale: SkillLocale): void {
  if (inject(ContentInModalKey, false)) return

  const nameLocale = loadCharacterLocales()[name]
  // Warm by the route guard before this runs.
  const heroName = heroDisplayName(name, locale)
  setupSkillTextMeta({
    title: heroName,
    keywords: APP_LOCALES.map((l) => nameLocale?.[l]),
    // Per-hero preview reusing the small picker thumbnail: Discord renders it,
    // but it is below the size FB/X require, so they fall back to a text-only
    // card.
    image: loadCharacterImages()[name],
    locale,
    pathIn: (l) => skillPath(l, name),
  })
}

/** The page that lists every phantimal, artifact or Honor Duel item of a kind.
 * It hands over its title, so that the titles in every language load with the
 * skill pages and not with each page that reads this module. */
export const setupSkillKindContentMeta = (
  kind: SkillKind,
  locale: SkillLocale,
  titleIn: (locale: SkillLocale) => string,
): void =>
  setupSkillTextMeta({
    title: titleIn(locale),
    keywords: APP_LOCALES.map(titleIn),
    locale,
    pathIn: (l) => skillKindPath(l, kind),
  })

interface PageMeta {
  title: string
  description: string
  /** The page's name in a tab title, where its section says part of `title`. */
  tab?: string
}

const GUIDE_META: Record<GuidePage, Record<AppLocale, PageMeta>> = {
  index: {
    en: {
      title: 'Guide',
      description:
        "AFK Journey guides and tools, from PvP teams and match-ups to how the game's mechanics work.",
    },
    zh: {
      title: '攻略',
      description: '剑与远征启程攻略与工具：从PvP阵容与对阵，到游戏机制如何运作。',
    },
    ko: {
      title: '가이드',
      description:
        'AFK: 새로운 여정 가이드와 도구 모음입니다. PvP 조합과 맞대결부터 게임 메커니즘이 작동하는 방식까지 다룹니다.',
    },
    ja: {
      title: 'ガイド',
      description:
        'AFKジャーニーの攻略ガイドとツール。PvPの編成や相性から、ゲームの仕組みまで解説します。',
    },
  },
  upgrades: {
    en: {
      title: 'Upgrades',
      description: 'Paragon and EX Refinement stat gains per level for every AFK Journey faction.',
    },
    zh: { title: '强化', description: '剑与远征启程各阵营每级冠阶与精炼的属性加成。' },
    ko: {
      title: '강화',
      description:
        'AFK: 새로운 여정 모든 진영의 파라곤 및 전용 장비 제련 단계별 속성 증가량을 정리했습니다.',
    },
    ja: {
      title: '強化',
      description:
        'AFKジャーニー全勢力の、グランドと専用装備の精錬によるレベルごとのステータス上昇値をまとめています。',
    },
  },
  mechanics: {
    en: {
      title: 'Mechanics',
      description:
        'AFK Journey heroes, phantimals, artifacts and Honor Duel items grouped by skill mechanic. See who has each one and the skills that give it.',
    },
    zh: {
      title: '机制',
      description:
        '按技能机制分组的剑与远征启程英雄、幻灵、神器和荣誉对决物品，查看每种机制有哪些英雄和物品，以及对应的技能。',
    },
    ko: {
      title: '메커니즘',
      description:
        'AFK: 새로운 여정 영웅, 팬텀, 메아리, 명예의 결투 아이템을 스킬 메커니즘별로 모았습니다. 메커니즘마다 해당하는 영웅과 아이템, 그 스킬을 확인할 수 있습니다.',
    },
    ja: {
      title: 'スキル効果',
      description:
        'AFKジャーニーの英雄、幻霊、残響、グローリーマッチのアイテムをスキル効果別に分類。効果ごとに該当する英雄とアイテム、そのスキルを確認できます。',
    },
  },
  factions: {
    en: {
      title: 'Faction Bonus',
      description:
        'How Faction Bonus and Tactics work in AFK Journey, to help you choose which factions to put on a team.',
    },
    zh: {
      title: '同阵营增益',
      description: '剑与远征启程同阵营增益与阵营克制的运作方式，帮你决定队伍里放哪些阵营。',
    },
    ko: {
      title: '동일 진영 버프',
      description:
        'AFK: 새로운 여정의 동일 진영 버프와 진영 상성이 어떻게 작동하는지 설명합니다. 팀에 어떤 진영을 넣을지 정하는 데 도움이 됩니다.',
    },
    ja: {
      title: '同勢力バフ',
      description:
        'AFKジャーニーの同勢力バフと勢力相性ルールの仕組みを解説。チームに入れる勢力を選ぶ参考になります。',
    },
  },
  damage: {
    en: {
      title: 'Damage Types',
      description:
        'AFK Journey damage types explained: how physical, magic and true damage and HP loss differ, and how to tell them apart in skill text.',
    },
    zh: {
      title: '伤害类型',
      description:
        '剑与远征启程伤害类型说明：物理、魔法、真实伤害与生命流失的区别，以及如何从技能描述中分辨。',
    },
    ko: {
      title: '대미지 유형',
      description:
        'AFK: 새로운 여정 대미지 유형. 물리·마법·고정 대미지와 HP 유실의 차이와 스킬 설명으로 구분하는 법을 정리했습니다.',
    },
    ja: {
      title: 'ダメージの種類',
      description:
        'AFKジャーニーのダメージの種類を解説。物理・魔法・確定ダメージとHP流失の違いと、スキルテキストでの見分け方をまとめています。',
    },
  },
  glossary: {
    en: {
      title: 'Glossary',
      description:
        'AFK Journey glossary: what the stats, statuses, control effects, targeting words and damage terms in skill text mean.',
    },
    zh: {
      title: '术语表',
      description: '剑与远征启程术语表：技能描述中各项属性、状态、控制效果、索敌与伤害用语的含义。',
    },
    ko: {
      title: '용어집',
      description:
        'AFK: 새로운 여정 용어집. 스킬 설명에 나오는 속성, 상태, 제어 효과, 타겟팅, 대미지 용어의 뜻을 정리했습니다.',
    },
    ja: {
      title: '用語集',
      description:
        'AFKジャーニーの用語集。スキルテキストに出てくるステータス、状態、行動阻害効果、ターゲット、ダメージに関する用語の意味を解説します。',
    },
  },
}

const HELP_META: Record<AppLocale, PageMeta> = {
  en: {
    title: 'Help',
    description:
      'Getting started with Stargazer: building, saving and sharing AFK Journey teams, and how each tool works.',
  },
  zh: {
    title: '帮助',
    description: 'Stargazer 入门：搭配、保存与分享剑与远征启程阵容，以及各个工具的使用方法。',
  },
  ko: {
    title: '도움말',
    description:
      'Stargazer 시작 안내입니다. AFK: 새로운 여정 진형을 만들고, 저장하고, 공유하는 방법과 각 도구의 사용법을 설명합니다.',
  },
  ja: {
    title: 'ヘルプ',
    description:
      'Stargazerの使い方。AFKジャーニーの編成の作成・保存・共有の方法と、各ツールの使い方を説明します。',
  },
}

const PRIVACY_META: Record<AppLocale, PageMeta> = {
  en: {
    title: 'Privacy',
    description:
      'What Stargazer keeps in your browser, and what it does with your Google account when you connect Google Drive.',
  },
  zh: {
    title: '隐私',
    description:
      'Stargazer 在你的浏览器中保存哪些数据，以及连接 Google Drive 后如何使用你的 Google 账号。',
  },
  ko: {
    title: '개인정보',
    description:
      'Stargazer가 브라우저에 보관하는 데이터와, Google Drive를 연결했을 때 Google 계정을 어떻게 사용하는지 안내합니다.',
  },
  ja: {
    title: 'プライバシー',
    description:
      'Stargazerがブラウザに保存するデータと、Google Driveに接続したときのGoogleアカウントの扱いについて説明します。',
  },
}

const TEAMS_META: Record<AppLocale, PageMeta> = {
  en: {
    title: 'Teams',
    description:
      'Build AFK Journey teams across several maps, save and manage them, and join screenshots into one image with the Image Stitcher.',
  },
  zh: {
    title: '阵容',
    description:
      '在多张地图上搭配剑与远征启程阵容，保存并管理阵容，还可以用图片拼接把多张截图拼成一张。',
  },
  ko: {
    title: '진형',
    description:
      '여러 맵에 걸쳐 AFK: 새로운 여정 진형을 구성하고 저장해 관리하세요. 이미지 이어 붙이기로 스크린샷 여러 장을 한 장으로 합칠 수도 있습니다.',
  },
  ja: {
    title: '編成',
    description:
      '複数のマップにまたがるAFKジャーニーの編成を作成し、保存・管理できます。画像結合でスクリーンショットを1枚にまとめることもできます。',
  },
}

/**
 * Sets up meta tags for a page with a title and description of its own: the
 * guide and its tools, Help and Teams (SSG and client). The head follows the
 * locale reactively instead of the value at setup: a guide page keeps its
 * view while the site language switches, and a Help page's locale routes
 * share one view instance. `address` is the page's one address, or its
 * route in each app locale, which search engines are then told about as
 * alternates. `section` is the part of the site the tab title names; a page
 * about the site itself has none.
 */
function setupPageMeta(
  locale: Ref<AppLocale>,
  meta: (locale: AppLocale) => PageMeta,
  address: string | ((locale: AppLocale) => string),
  section?: Section,
): void {
  const perLocale = typeof address !== 'string'
  const pathFor = (l: AppLocale): string => (typeof address === 'string' ? address : address(l))
  useHead(
    computed(() => {
      const { title, description, tab } = meta(locale.value)
      const path = pathFor(locale.value)
      return {
        title: tabTitle(tab ?? title, section && SECTIONS[section][locale.value]),
        meta: [
          { name: 'description', content: description },
          { name: 'keywords', content: [...BASE_KEYWORDS, title].join(', ') },
          { property: 'og:title', content: title },
          { property: 'og:description', content: description },
          { property: 'og:url', content: `${ORIGIN}${path}` },
        ],
        link: [
          { rel: 'canonical', href: `${ORIGIN}${path}` },
          ...(perLocale
            ? [
                ...APP_LOCALES.map((code) => ({
                  rel: 'alternate' as const,
                  hreflang: code,
                  href: `${ORIGIN}${pathFor(code)}`,
                })),
                {
                  rel: 'alternate' as const,
                  hreflang: 'x-default',
                  href: `${ORIGIN}${pathFor('en')}`,
                },
              ]
            : []),
        ],
      }
    }),
  )
}

export const setupGuideContentMeta = (locale: Ref<AppLocale>, page: GuidePage): void =>
  setupPageMeta(
    locale,
    (l) => GUIDE_META[page][l],
    guidePath(page),
    page === 'index' ? 'game' : 'guide',
  )

export const setupHelpContentMeta = (locale: Ref<AppLocale>): void =>
  setupPageMeta(locale, (l) => HELP_META[l], helpPath)

export const setupPrivacyContentMeta = (locale: Ref<AppLocale>): void =>
  setupPageMeta(locale, (l) => PRIVACY_META[l], PRIVACY_PATH)

export const setupTeamsContentMeta = (locale: Ref<AppLocale>): void =>
  setupPageMeta(locale, (l) => TEAMS_META[l], '/teams', 'game')

const SKILLS_DESCRIPTION =
  'AFK Journey skills in multiple languages: heroes, phantimals, artifacts and Honor Duel. Search by name, skill text or mechanic.'

/** The head of the `/skills` hero list, which reads in English in every site language. */
export const SKILLS_INDEX_HEAD = {
  title: tabTitle('Skills', SECTIONS.game.en),
  meta: [
    { name: 'description', content: SKILLS_DESCRIPTION },
    { property: 'og:description', content: SKILLS_DESCRIPTION },
    { property: 'og:url', content: `${ORIGIN}/skills` },
  ],
  link: [{ rel: 'canonical', href: `${ORIGIN}/skills` }],
}

// A page titled by its own `<prefix>-title` and `<prefix>-description` text,
// with `<prefix>-title-short` as its name in the tab title where it has one.
const setupTextMeta = (
  locale: Ref<AppLocale>,
  prefix: string,
  path: string,
  section: Section,
): void => {
  const strings = loadAppLocales()
  setupPageMeta(
    locale,
    (l) => ({
      title: strings[`${prefix}-title`]![l],
      description: strings[`${prefix}-description`]![l],
      tab: strings[`${prefix}-title-short`]?.[l],
    }),
    path,
    section,
  )
}

export const setupSlContentMeta = (locale: Ref<AppLocale>): void =>
  setupTextMeta(locale, 'sl', SL_GENERATOR_PATH, 'pvp')

export const setupSlRulesContentMeta = (locale: Ref<AppLocale>): void =>
  setupTextMeta(locale, 'rules', SL_RULES_PATH, 'pvp')

export const setupSlListsContentMeta = (locale: Ref<AppLocale>): void =>
  setupTextMeta(locale, 'lists', SL_LISTS_PATH, 'pvp')

export const setupWwwContentMeta = (locale: Ref<AppLocale>): void =>
  setupTextMeta(locale, 'www', WWW_PATH, 'pvp')

export const setupShopContentMeta = (locale: Ref<AppLocale>): void =>
  setupTextMeta(locale, 'shop', HD_SHOP_PATH, 'duel')

export const setupShopProbabilityContentMeta = (locale: Ref<AppLocale>): void =>
  setupTextMeta(locale, 'shop-probability', HD_SHOP_PROBABILITY_PATH, 'duel')

export const setupDuelInteractionsContentMeta = (locale: Ref<AppLocale>): void =>
  setupTextMeta(locale, 'duel-interactions', HD_INTERACTIONS_PATH, 'duel')
