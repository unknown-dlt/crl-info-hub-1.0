export type Rarity = 'common' | 'rare' | 'epic' | 'legendary'
export type CardType = 'troop' | 'spell' | 'building'

/** Карта из каталога (RoyaleAPI + i18n + изображение) */
export interface CatalogCard {
  key: string
  id: number
  elixir: number
  type: CardType | string
  rarity: string
  arena: number
  nameEn: string
  nameRu: string
  descRu: string
  descEn: string
  imageUrl: string
}

export type DeckDifficulty = 'easy' | 'medium' | 'hard'
export type DeckType = 'beatdown' | 'control' | 'cycle' | 'siege' | 'bait'

export interface CrDeck {
  id: number
  name: string
  difficulty: DeckDifficulty
  type: DeckType
  elixir: number
  winRate: number
  popularity: number
  rating: number
  /** Ключи карт из cardsCatalog.json */
  cardKeys: string[]
  description: string
  strategy: string
  tags: string[]
}

export type EventStatus = 'upcoming' | 'ongoing' | 'completed' | 'announced'
export type EventPriority = 'high' | 'medium' | 'low'
export type EventKind = 'tournaments' | 'news' | 'updates' | 'balance' | 'esports'

export interface CrEvent {
  id: number
  title: string
  type: EventKind
  status: EventStatus
  priority: EventPriority
  date: string
  description: string
  featured?: boolean
  subtitle?: string
  location?: string
  entry?: string
  prize?: string
  player?: string
  region?: string
  format?: string
  rewards?: string | string[]
  streamer?: string
  platform?: string
  details?: {
    prize?: string
    teams?: string
    format?: string
    stream?: string
  }
  changes?: string[]
  stats?: {
    rarity?: string
    elixir?: string
    type?: string
    release?: string
  }
  fixes?: string[]
  highlights?: string[]
  features?: string[]
}

/** Подоценки по осям (0–100), эвристика для визуализации */
export interface DeckAnalysisBreakdown {
  offense: number
  defense: number
  tempo: number
  versatility: number
}

export interface DeckAnalysisResult {
  /** Условная оценка 0–100 */
  score: number
  /** Буквенная ступень по итоговому баллу */
  grade: 'S' | 'A' | 'B' | 'C' | 'D' | '—'
  /** Основной стиль колоды */
  style: string
  /** Средний эликсир */
  avgElixir: number
  /** Сумма эликсира 4 самых дешёвых карт (оценка цикла) */
  cycleFour: number
  /** Подоценки */
  breakdown: DeckAnalysisBreakdown
  /** Замеченные пары карт из справочника синергий */
  synergyHits: string[]
  /** Короткие рекомендации по слабым местам */
  recommendations: string[]
  /** Распределение типов */
  counts: { troop: number; spell: number; building: number }
  strengths: string[]
  weaknesses: string[]
  /** Предупреждения и ошибки комплекта */
  issues: { level: 'info' | 'warn' | 'error'; text: string }[]
}
