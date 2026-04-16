import type { CatalogCard } from './types'
import raw from './cardsCatalog.json'

export const cardsCatalog = raw as CatalogCard[]

export const catalogByKey = new Map<string, CatalogCard>(cardsCatalog.map((c) => [c.key, c]))

export function getCard(key: string): CatalogCard | undefined {
  return catalogByKey.get(key)
}
