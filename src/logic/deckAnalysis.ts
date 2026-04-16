import type { CatalogCard } from '../data/types'
import type { DeckAnalysisBreakdown, DeckAnalysisResult } from '../data/types'

/** Карты, которые обычно считают «победными условиями» (атака по башням / большой урон) */
const WIN_CONDITION_KEYS = new Set<string>([
  'hog-rider',
  'giant',
  'royal-giant',
  'golem',
  'elixir-golem',
  'goblin-giant',
  'balloon',
  'lava-hound',
  'super-lava-hound',
  'x-bow',
  'mortar',
  'graveyard',
  'goblin-barrel',
  'miner',
  'royal-hogs',
  'battle-ram',
  'wall-breakers',
  'skeleton-barrel',
  'sparky',
  'mega-knight',
  'pekka',
  'three-musketeers',
  'electro-giant',
  'giant-skeleton',
  'royal-recruits',
  'ram-rider',
  'prince',
  'dark-prince',
  'raging-prince',
])

/** Надёжный ответ по воздуху / сброс */
const AIR_DEFENSE_KEYS = new Set<string>([
  'archers',
  'musketeer',
  'baby-dragon',
  'wizard',
  'executioner',
  'hunter',
  'electro-wizard',
  'minions',
  'minion-horde',
  'mega-minion',
  'magic-archer',
  'inferno-dragon',
  'electro-dragon',
  'tesla',
  'flying-machine',
  'archer-queen',
  'dart-goblin',
  'firecracker',
  'skeleton-dragons',
  'phoenix',
  'bats',
  'zappies',
])

/** Сплэш / урон по площади (упрощённо) */
const SPLASH_KEYS = new Set<string>([
  'valkyrie',
  'wizard',
  'baby-dragon',
  'executioner',
  'bowler',
  'bomber',
  'fireball',
  'poison',
  'freeze',
  'rocket',
  'lightning',
  'tornado',
  'earthquake',
  'electro-dragon',
  'mega-knight',
  'witch',
  'dark-prince',
  'ice-wizard',
  'firecracker',
  'giant-snowball',
  'barbarian-barrel',
  'the-log',
  'arrows',
  'zap',
  'party-rocket',
])

/** Тяжёлые цели / крупные танки (для проверки «есть ли ответ») */
const TANK_KILLER_KEYS = new Set<string>([
  'inferno-tower',
  'inferno-dragon',
  'pekka',
  'mini-pekka',
  'skeleton-army',
  'guards',
  'cannon',
  'bomb-tower',
])

/**
 * Известные пары (обе карты в колоде). Демо-справочник, не полный список меты.
 * Формат: [ключ1, ключ2, короткая подпись]
 */
const SYNERGY_PAIRS: ReadonlyArray<readonly [string, string, string]> = [
  ['hog-rider', 'fireball', 'Хог + файрбол (добивание / снос)'],
  ['hog-rider', 'earthquake', 'Хог + землетрясение'],
  ['giant', 'wizard', 'Гигант + маг'],
  ['giant', 'mega-minion', 'Гигант + мега-миньон'],
  ['golem', 'night-witch', 'Голем + ночная ведьма'],
  ['lava-hound', 'balloon', 'Лава + шар'],
  ['miner', 'wall-breakers', 'Шахтёр + вб'],
  ['goblin-barrel', 'rocket', 'Бочка + рокет (закрытие)'],
  ['x-bow', 'tesla', 'Икс-лук + тесла'],
  ['mortar', 'knight', 'Миномёт + рыцарь'],
  ['graveyard', 'poison', 'Кладбище + яд'],
  ['royal-giant', 'fisherman', 'Пушка РГ + рыбак'],
  ['electro-giant', 'tornado', 'Электрогигант + торнадо'],
  ['pekka', 'battle-ram', 'Пекка + таран'],
  ['hog-rider', 'ice-golem', 'Хог + ледяной голем'],
  ['balloon', 'freeze', 'Шар + заморозка'],
  ['royal-hogs', 'heal-spirit', 'Королевские хрюшки + хил-спирит'],
]

function isSpell(c: CatalogCard) {
  return c.type === 'spell'
}
function isBuilding(c: CatalogCard) {
  return c.type === 'building'
}
function isTroop(c: CatalogCard) {
  return c.type === 'troop'
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function roundScore(n: number) {
  return Math.round(n)
}

function gradeFromScore(score: number, empty: boolean): DeckAnalysisResult['grade'] {
  if (empty) return '—'
  if (score >= 88) return 'S'
  if (score >= 75) return 'A'
  if (score >= 60) return 'B'
  if (score >= 42) return 'C'
  return 'D'
}

/** Сумма эликсира до четырёх самых дешёвых карт (если карт меньше четырёх — по фактическому числу) */
function cycleFourElixir(cards: CatalogCard[]): number {
  if (cards.length === 0) return 0
  const sorted = cards.map((c) => c.elixir).sort((a, b) => a - b)
  const n = Math.min(4, sorted.length)
  return sorted.slice(0, n).reduce((a, b) => a + b, 0)
}

function findSynergyHits(keys: Set<string>): string[] {
  const out: string[] = []
  for (const [a, b, label] of SYNERGY_PAIRS) {
    if (keys.has(a) && keys.has(b)) out.push(label)
  }
  return out
}

function buildBreakdown(params: {
  winCon: number
  air: number
  splash: number
  avgElixir: number
  cycleFour: number
  counts: { troop: number; spell: number; building: number }
  heavySpells: number
  lightSpells: number
  tankKill: number
  keys: Set<string>
}): DeckAnalysisBreakdown {
  const { winCon, air, splash, avgElixir, cycleFour, counts, heavySpells, lightSpells, tankKill, keys } = params

  let offense = 32
  offense += Math.min(winCon, 3) * 14
  if (keys.has('miner') || keys.has('goblin-barrel')) offense += 8
  if (heavySpells >= 1) offense += 10
  if (winCon === 0) offense -= 22
  offense = clamp(offense, 0, 100)

  let defense = 28
  if (air >= 2) defense += 32
  else if (air === 1) defense += 14
  else defense -= 8
  if (splash >= 2) defense += 18
  else if (splash === 1) defense += 6
  if (counts.building >= 1) defense += 12
  if (tankKill >= 1) defense += 10
  defense = clamp(defense, 0, 100)

  let tempo = 72
  const ideal = 3.45
  tempo -= Math.abs(avgElixir - ideal) * 14
  if (avgElixir >= 4.4) tempo -= 18
  if (avgElixir <= 2.85 && cycleFour <= 13) tempo += 14
  if (avgElixir <= 2.6) tempo -= 8
  if (cycleFour >= 18) tempo -= 12
  tempo = clamp(tempo, 0, 100)

  let versatility = 55
  if (counts.spell >= 2 && counts.spell <= 4) versatility += 18
  if (counts.spell === 0) versatility -= 25
  if (counts.spell >= 6) versatility -= 20
  if (counts.troop >= 4 && counts.troop <= 6) versatility += 12
  if (heavySpells >= 1 && lightSpells >= 1) versatility += 14
  if (counts.building >= 3) versatility -= 15
  versatility = clamp(versatility, 0, 100)

  return {
    offense: roundScore(offense),
    defense: roundScore(defense),
    tempo: roundScore(tempo),
    versatility: roundScore(versatility),
  }
}

function buildRecommendations(
  b: DeckAnalysisBreakdown,
  weaknesses: string[],
  synergyHits: string[],
): string[] {
  const rec: string[] = []
  const weakest = [
    { k: 'offense' as const, v: b.offense, t: 'Добавьте явную угрозу по башне или тяжёлое заклинание.' },
    { k: 'defense' as const, v: b.defense, t: 'Усильте ответ по воздуху или сплэш против орд.' },
    { k: 'tempo' as const, v: b.tempo, t: 'Сбалансируйте средний эликсир или ускорьте цикл дешёвыми картами.' },
    { k: 'versatility' as const, v: b.versatility, t: 'Разнообразьте роли: заклинания + войска, без перекоса.' },
  ]
  weakest.sort((a, c) => a.v - c.v)
  for (const w of weakest) {
    if (w.v < 58 && rec.length < 3) rec.push(w.t)
  }
  if (synergyHits.length === 0 && b.offense >= 50 && rec.length < 3) {
    rec.push('Подберите пары карт с явной синергией (танк + поддержка, угроза + спелл).')
  }
  for (const x of weaknesses) {
    if (rec.length >= 4) break
    if (x.includes('Нет явного')) rec.push('Возьмите win condition под свой стиль (хог, танк, шахтёр, осада).')
  }
  return rec.slice(0, 4)
}

export function analyzeDeck(keys: string[], resolve: (k: string) => CatalogCard | undefined): DeckAnalysisResult {
  const cards = keys.map(resolve).filter((c): c is CatalogCard => !!c)
  const issues: DeckAnalysisResult['issues'] = []
  const strengths: string[] = []
  const weaknesses: string[] = []
  const keySet = new Set(keys)

  const empty = keys.length === 0
  if (empty) {
    issues.push({ level: 'error', text: 'Добавьте 8 карт, чтобы получить анализ.' })
    const zero: DeckAnalysisBreakdown = { offense: 0, defense: 0, tempo: 0, versatility: 0 }
    return {
      score: 0,
      grade: '—',
      style: '—',
      avgElixir: 0,
      cycleFour: 0,
      breakdown: zero,
      synergyHits: [],
      recommendations: ['Соберите полную колоду из 8 карт.'],
      counts: { troop: 0, spell: 0, building: 0 },
      strengths: [],
      weaknesses: ['Колода пуста'],
      issues,
    }
  }

  if (keys.length < 8) {
    issues.push({ level: 'warn', text: `В колоде ${keys.length}/8 карт — для Clash Royale нужно ровно 8.` })
  }

  const dup = keys.filter((k, i) => keys.indexOf(k) !== i)
  if (dup.length) {
    issues.push({ level: 'error', text: 'Повтор карт: в колоде не должно быть дубликатов.' })
  }

  const sum = cards.reduce((s, c) => s + c.elixir, 0)
  const avgElixir = cards.length ? sum / cards.length : 0
  const cycleFour = cycleFourElixir(cards)

  const counts = {
    troop: cards.filter(isTroop).length,
    spell: cards.filter(isSpell).length,
    building: cards.filter(isBuilding).length,
  }

  let winCon = 0
  let air = 0
  let splash = 0
  let tankKill = 0
  for (const k of keys) {
    if (WIN_CONDITION_KEYS.has(k)) winCon++
    if (AIR_DEFENSE_KEYS.has(k)) air++
    if (SPLASH_KEYS.has(k)) splash++
    if (TANK_KILLER_KEYS.has(k)) tankKill++
  }

  const heavySpells = cards.filter((c) => isSpell(c) && c.elixir >= 4).length
  const lightSpells = cards.filter((c) => isSpell(c) && c.elixir <= 3).length

  if (counts.spell === 0) {
    issues.push({ level: 'warn', text: 'Нет заклинаний — сложнее сбивать бэит и добивать здания.' })
    weaknesses.push('Нет заклинаний')
  } else if (counts.spell >= 5) {
    issues.push({ level: 'warn', text: 'Очень много заклинаний — может не хватать постоянного давления войсками.' })
  }

  if (counts.building === 0) {
    issues.push({ level: 'info', text: 'Нет зданий — это нормально, но иногда здание помогает на защите.' })
  } else if (counts.building >= 3) {
    issues.push({ level: 'warn', text: 'Много зданий — колода может быть тяжёлой и предсказуемой.' })
  }

  if (winCon === 0) {
    issues.push({
      level: 'warn',
      text: 'Не найдено типичной «победной» карты (танк, хог, осадное здание, шахтёр и т.д.) — проверьте замысел колоды.',
    })
    weaknesses.push('Нет явного условного win condition')
  } else {
    strengths.push(`Победные карты (эвристика): ${winCon}`)
  }

  if (air <= 1) {
    issues.push({ level: 'warn', text: 'Мало карт, которые хорошо отвечают по воздуху (по нашей модели).' })
    weaknesses.push('Слабее против воздуха')
  } else {
    strengths.push('Есть ответ по воздуху')
  }

  if (splash <= 1) {
    issues.push({ level: 'info', text: 'Мало сплэша — против орд может быть сложнее.' })
  } else {
    strengths.push('Есть сплэш / урон по площади')
  }

  if (heavySpells === 0 && counts.spell > 0) {
    issues.push({ level: 'info', text: 'Нет тяжёлого заклинания (4+ эл.) — иногда не хватает сброса по крупным пачкам.' })
  }

  if (lightSpells === 0 && counts.spell > 0) {
    issues.push({ level: 'info', text: 'Нет дешёвого заклинания (≤3 эл.) — цикл и сбитие бэита могут пострадать.' })
  }

  if (avgElixir >= 4.3) {
    issues.push({ level: 'warn', text: 'Высокий средний эликсир — нужна экономика и защита без ошибок.' })
    weaknesses.push('Тяжёлый средний эликсир')
  } else if (avgElixir <= 2.8) {
    strengths.push('Низкий средний эликсир — быстрый цикл')
    if (winCon === 0) {
      issues.push({ level: 'info', text: 'Быстрый цикл без явного танка — убедитесь, что есть план урона по башне.' })
    }
  }

  let style = 'Смешанный темп'
  if (avgElixir < 3.1) style = 'Быстрый цикл'
  else if (avgElixir > 4.0) style = 'Тяжёлая / битдаун'
  else if (counts.building >= 2) style = 'Контроль с зданиями'
  if (keys.some((k) => k === 'x-bow' || k === 'mortar')) style = 'Осада (siege)'

  const breakdown = buildBreakdown({
    winCon,
    air,
    splash,
    avgElixir,
    cycleFour,
    counts,
    heavySpells,
    lightSpells,
    tankKill,
    keys: keySet,
  })

  const synergyHits = findSynergyHits(keySet)
  if (synergyHits.length) {
    strengths.push(`Синергии: ${synergyHits.length} из справочника`)
  }

  /** Итог: взвешенная композиция подоценок + штрафы за комплект */
  let score =
    breakdown.offense * 0.28 +
    breakdown.defense * 0.26 +
    breakdown.tempo * 0.26 +
    breakdown.versatility * 0.2

  if (keys.length < 8) score -= 12
  if (dup.length) score -= 28
  if (winCon === 0) score -= 14
  if (air <= 1) score -= 8
  if (avgElixir > 4.55) score -= 10
  if (synergyHits.length >= 2) score += 6

  score = clamp(roundScore(score), 0, 100)

  const recommendations = buildRecommendations(breakdown, weaknesses, synergyHits)

  return {
    score,
    grade: gradeFromScore(score, false),
    style,
    avgElixir: Math.round(avgElixir * 10) / 10,
    cycleFour,
    breakdown,
    synergyHits,
    recommendations,
    counts,
    strengths,
    weaknesses,
    issues,
  }
}
