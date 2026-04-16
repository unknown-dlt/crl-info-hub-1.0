import type { CardType, DeckDifficulty, DeckType, EventKind, EventStatus, Rarity } from '../data/types'

export function cardTypeLabel(t: CardType): string {
  const m: Record<CardType, string> = {
    troop: 'Войска',
    spell: 'Заклинания',
    building: 'Здания',
  }
  return m[t]
}

/** Тип карты из каталога (строка API) */
export function catalogTypeLabel(t: string): string {
  const x = t.toLowerCase()
  if (x === 'troop') return 'Войска'
  if (x === 'spell') return 'Заклинание'
  if (x === 'building') return 'Здание'
  return t
}

export function catalogRarityLabel(r: string): string {
  const m: Record<string, string> = {
    common: 'Обычная',
    rare: 'Редкая',
    epic: 'Эпическая',
    legendary: 'Легендарная',
    champion: 'Чемпион',
  }
  return m[r.toLowerCase()] ?? r
}

export function rarityLabel(r: Rarity): string {
  return catalogRarityLabel(r)
}

export function deckTypeLabel(t: DeckType): string {
  const m: Record<DeckType, string> = {
    beatdown: 'Битдаун',
    control: 'Контроль',
    cycle: 'Цикл',
    siege: 'Осада',
    bait: 'Бэйт',
  }
  return m[t]
}

export function difficultyLabel(d: DeckDifficulty): string {
  const m: Record<DeckDifficulty, string> = {
    easy: 'Лёгкая',
    medium: 'Средняя',
    hard: 'Сложная',
  }
  return m[d]
}

export function eventKindLabel(t: EventKind): string {
  const m: Record<EventKind, string> = {
    tournaments: 'Турнир',
    news: 'Новость',
    updates: 'Обновление',
    balance: 'Баланс',
    esports: 'Киберспорт',
  }
  return m[t]
}

export function eventStatusLabel(s: EventStatus): string {
  const m: Record<EventStatus, string> = {
    upcoming: 'Предстоящее',
    ongoing: 'Текущее',
    completed: 'Завершено',
    announced: 'Анонсировано',
  }
  return m[s]
}

export function priorityLabel(p: 'high' | 'medium' | 'low'): string {
  const m = { high: 'Высокий', medium: 'Средний', low: 'Низкий' }
  return m[p]
}
