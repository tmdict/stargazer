/* The titles and group headings of the Skills pages beside the heroes', in every
 * skill-text language, since such a page reads in one language from top to
 * bottom. The site's languages take the site's own words (src/locales), and the
 * others are written here. Kinds, tiers and the mode carry the names the game
 * gives them in each language. */

import { loadCharacters } from '@/lib/dataLoader'
import { duelHeroes, duelTrialGroups } from '@/lib/hd/heroes'
import type { SkillKind } from '@/lib/skillKinds'
import type { CharacterType } from '@/lib/types/character'
import { isAppLocale, type AppLocale, type SkillLocale } from '@/lib/types/i18n'
import { interpolate } from './interpolate'
import { goodName } from './shopGoodNames'
import type { SkillItem, SkillItemGroup } from './skillItems'
import { appLabel, gameLabel } from './skillLabels'
import { skillKindTitle } from './skillsMenu'

type Words = Record<
  | SkillKind
  | Extract<SkillItemGroup, string>
  // What came before season 1 and stays in every season.
  | 'pre-season'
  // `{n}` is the season's number.
  | 'season'
  // The heroes Honor Duel's shop sells.
  | 'shop'
  // The Trial Card that brings its other heroes, by its name in the shop's list.
  | 'trial-card-45',
  string
>

const WORDS: Record<Exclude<SkillLocale, AppLocale>, Words> = {
  'zh-tw': {
    phantimals: '幻靈',
    artifacts: '迴響',
    'hd-units': '榮譽對決角色',
    'hd-artifacts': '榮譽對決靈器',
    'hd-equipment': '榮譽對決裝備',
    season: '第{n}賽季',
    'pre-season': '賽季前',
    rare: '稀有',
    elite: '精英',
    epic: '史詩',
    legendary: '傳說',
    creatures: '怪物',
    shop: '商店',
    'trial-card-45': '巔峰體驗卡',
  },
  fr: {
    phantimals: 'Spectroanimaux',
    artifacts: 'Artefacts',
    'hd-units': "Unités du Duel d'honneur",
    'hd-artifacts': "Artefacts du Duel d'honneur",
    'hd-equipment': "Équipement du Duel d'honneur",
    season: 'Saison {n}',
    'pre-season': 'Avant-saison',
    rare: 'Rare',
    elite: 'Élite',
    epic: 'Épique',
    legendary: 'Légendaire',
    creatures: 'Créatures',
    shop: 'Boutique',
    'trial-card-45': "Carte d'épreuve suprême",
  },
  de: {
    phantimals: 'Phantiere',
    artifacts: 'Artefakte',
    'hd-units': 'Einheiten im Ehrenduell',
    'hd-artifacts': 'Artefakte im Ehrenduell',
    'hd-equipment': 'Ausrüstung im Ehrenduell',
    season: 'Saison {n}',
    'pre-season': 'Vor Saisonbeginn',
    rare: 'Selten',
    elite: 'Elite',
    epic: 'Episch',
    legendary: 'Legendär',
    creatures: 'Kreaturen',
    shop: 'Laden',
    'trial-card-45': 'Überragende Prüfungskarte',
  },
  es: {
    phantimals: 'Fantasmales',
    artifacts: 'Artefactos',
    'hd-units': 'Unidades del Duelo Honorífico',
    'hd-artifacts': 'Artefactos del Duelo Honorífico',
    'hd-equipment': 'Equipamiento del Duelo Honorífico',
    season: 'Temporada {n}',
    'pre-season': 'Pretemporada',
    rare: 'Raro',
    elite: 'Élite',
    epic: 'Épico',
    legendary: 'Legendario',
    creatures: 'Criaturas',
    shop: 'Tienda',
    'trial-card-45': 'Tarjeta de prueba suprema',
  },
  pt: {
    phantimals: 'Fantimais',
    artifacts: 'Artefatos',
    'hd-units': 'Unidades do Duelo de Honra',
    'hd-artifacts': 'Artefatos do Duelo de Honra',
    'hd-equipment': 'Equipamento do Duelo de Honra',
    season: 'Temporada {n}',
    'pre-season': 'Pré-temporada',
    rare: 'Raro',
    elite: 'Elite',
    epic: 'Épico',
    legendary: 'Lendário',
    creatures: 'Criaturas',
    shop: 'Loja',
    'trial-card-45': 'Carta de Teste Suprema',
  },
  it: {
    phantimals: 'Fantanimali',
    artifacts: 'Manufatti',
    'hd-units': "Unità del Duello d'onore",
    'hd-artifacts': "Manufatti del Duello d'onore",
    'hd-equipment': "Equipaggiamento del Duello d'onore",
    season: 'Stagione {n}',
    'pre-season': 'Pre-stagione',
    rare: 'Raro',
    elite: 'Élite',
    epic: 'Epico',
    legendary: 'Leggendario',
    creatures: 'Creature',
    shop: 'Negozio',
    'trial-card-45': 'Carta Sfida suprema',
  },
  ru: {
    phantimals: 'Зверотени',
    artifacts: 'Артефакты',
    'hd-units': 'Боевые единицы дуэли чести',
    'hd-artifacts': 'Артефакты дуэли чести',
    'hd-equipment': 'Снаряжение дуэли чести',
    season: 'Сезон {n}',
    'pre-season': 'Предсезонье',
    rare: 'Редкое',
    elite: 'Элитное',
    epic: 'Эпическое',
    legendary: 'Легендарное',
    creatures: 'Существа',
    shop: 'Лавка',
    'trial-card-45': 'Высшая карта испытания',
  },
  th: {
    phantimals: 'สัตว์ภูตผี',
    artifacts: 'อาร์ติแฟกต์',
    'hd-units': 'ยูนิตในดวลทรงเกียรติ',
    'hd-artifacts': 'อาร์ติแฟกต์ในดวลทรงเกียรติ',
    'hd-equipment': 'อุปกรณ์ในดวลทรงเกียรติ',
    season: 'ซีซั่น {n}',
    'pre-season': 'ก่อนซีซั่น',
    rare: 'หายาก',
    elite: 'ชั้นยอด',
    epic: 'มหากาพย์',
    legendary: 'ตำนาน',
    creatures: 'สิ่งมีชีวิต',
    shop: 'ร้านค้า',
    'trial-card-45': 'การ์ดทดลองเลอเลิศ',
  },
  vi: {
    phantimals: 'Huyễn Linh Sinh Vật',
    artifacts: 'Di Vật',
    'hd-units': 'Đơn Vị trong Quyết Đấu Danh Dự',
    'hd-artifacts': 'Di Vật trong Quyết Đấu Danh Dự',
    'hd-equipment': 'Trang Bị trong Quyết Đấu Danh Dự',
    season: 'Mùa Giải {n}',
    'pre-season': 'Tiền Mùa Giải',
    rare: 'Hiếm',
    elite: 'Siêu Cấp',
    epic: 'Sử Thi',
    legendary: 'Huyền Thoại',
    creatures: 'Sinh Vật',
    shop: 'Cửa Tiệm',
    'trial-card-45': 'Thẻ Dùng Thử Thăng Thiên',
  },
  id: {
    phantimals: 'Phantimal',
    artifacts: 'Artefak',
    'hd-units': 'Unit Duel Kehormatan',
    'hd-artifacts': 'Artefak Duel Kehormatan',
    'hd-equipment': 'Equipment Duel Kehormatan',
    season: 'Musim {n}',
    'pre-season': 'Pramusim',
    rare: 'Rare',
    elite: 'Elite',
    epic: 'Epic',
    legendary: 'Legendary',
    creatures: 'Makhluk',
    shop: 'Toko',
    'trial-card-45': 'Supreme Trial Card',
  },
  tr: {
    phantimals: 'Hayalet Hayvanlar',
    artifacts: 'Eserler',
    'hd-units': 'Onur Düellosu Birimleri',
    'hd-artifacts': 'Onur Düellosu Eserleri',
    'hd-equipment': 'Onur Düellosu Ekipmanı',
    season: 'Sezon {n}',
    'pre-season': 'Sezon Öncesi',
    rare: 'Nadir',
    elite: 'Seçkin',
    epic: 'Destansı',
    legendary: 'Efsanevi',
    creatures: 'Yaratıklar',
    shop: 'Dükkân',
    'trial-card-45': 'Olağanüstü Deneme Kartı',
  },
  pl: {
    phantimals: 'Widmaki',
    artifacts: 'Artefakty',
    'hd-units': 'Jednostki w Pojedynku honorowym',
    'hd-artifacts': 'Artefakty w Pojedynku honorowym',
    'hd-equipment': 'Ekwipunek w Pojedynku honorowym',
    season: 'Sezon {n}',
    'pre-season': 'Przedsezonowe',
    rare: 'Rzadki',
    elite: 'Elitarny',
    epic: 'Epicki',
    legendary: 'Legendarny',
    creatures: 'Stworzenia',
    shop: 'Sklep',
    'trial-card-45': 'Doskonała Karta Próba',
  },
}

const siteWords = (lang: AppLocale): Words => ({
  phantimals: skillKindTitle('phantimals', lang),
  artifacts: skillKindTitle('artifacts', lang),
  'hd-units': skillKindTitle('hd-units', lang),
  'hd-artifacts': skillKindTitle('hd-artifacts', lang),
  'hd-equipment': skillKindTitle('hd-equipment', lang),
  season: appLabel('season', lang),
  'pre-season': appLabel('pre-season', lang),
  rare: gameLabel('rare', lang),
  elite: gameLabel('elite', lang),
  epic: gameLabel('epic', lang),
  legendary: gameLabel('legendary', lang),
  creatures: appLabel('creatures', lang),
  shop: appLabel('shop', lang),
  'trial-card-45': goodName('trial-card-45', lang),
})

const wordsIn = (lang: SkillLocale): Words => (isAppLocale(lang) ? siteWords(lang) : WORDS[lang])

/** The title of a kind's page in the page's language. */
export const skillPageTitle = (kind: SkillKind, lang: SkillLocale): string => wordsIn(lang)[kind]

const groupTitle = (group: SkillItemGroup, lang: SkillLocale): string => {
  const words = wordsIn(lang)
  if (typeof group === 'string') return words[group]
  return group === 0 ? words['pre-season'] : interpolate(words.season, { n: group })
}

/** A page's items under their headings, in the order of the list. A page of one
 * group needs no heading, as its title says it. */
export function groupItems(
  items: readonly SkillItem[],
  lang: SkillLocale,
): { title: string; items: SkillItem[] }[] {
  const groups = new Map<SkillItemGroup | undefined, SkillItem[]>()
  for (const item of items) {
    const group = groups.get(item.group)
    if (group) group.push(item)
    else groups.set(item.group, [item])
  }
  return [...groups].map(([group, grouped]) => ({
    title: group === undefined ? '' : groupTitle(group, lang),
    items: grouped,
  }))
}

/** The heroes of Honor Duel under the headings of the units page: those its
 * shop sells, then those only a Trial Card brings. A card without words here
 * goes by its name in English. */
export function duelHeroSources(lang: SkillLocale): { title: string; heroes: CharacterType[] }[] {
  const heroes = loadCharacters()
  const words = wordsIn(lang)
  const cards: Partial<Record<string, string>> = words
  return [
    { title: words.shop, heroes: duelHeroes(heroes) },
    ...duelTrialGroups(heroes).map(({ card, units }) => ({
      title: cards[card] ?? goodName(card, isAppLocale(lang) ? lang : 'en'),
      heroes: units,
    })),
  ]
}
