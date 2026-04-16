import type { EventKind } from '../data/types'

export function eventTypeColor(kind: EventKind): string {
  const colors: Record<EventKind, string> = {
    tournaments: '#4CAF50',
    news: '#FF9800',
    updates: '#2196F3',
    balance: '#E91E63',
    esports: '#9C27B0',
  }
  return colors[kind]
}
