/**
 * Fetches official-style card data from RoyaleAPI open data and merges Russian i18n.
 * Run: node scripts/build-cards-catalog.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, '..')

const CARDS_URL = 'https://royaleapi.github.io/cr-api-data/json/cards.json'
const I18N_URL = 'https://royaleapi.github.io/cr-api-data/json/cards_i18n.json'

const IMAGE_BASE =
  'https://raw.githubusercontent.com/RoyaleAPI/cr-api-assets/master/cards'

async function fetchJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`)
  return res.json()
}

function pickRu(i18n) {
  const lang = i18n?._lang
  if (!lang) return { name: '', desc: '' }
  const name = lang.name?.ru || lang.name?.en || ''
  const desc = lang.description?.ru || lang.description?.en || ''
  return { name, desc }
}

function normalizeType(t) {
  const x = String(t).toLowerCase()
  if (x === 'troop') return 'troop'
  if (x === 'spell') return 'spell'
  if (x === 'building') return 'building'
  return x
}

function normalizeRarity(r) {
  return String(r).toLowerCase()
}

async function main() {
  const [cards, i18nList] = await Promise.all([fetchJson(CARDS_URL), fetchJson(I18N_URL)])

  const i18nByKey = new Map(i18nList.map((c) => [c.key, c]))

  const merged = cards
    .filter((c) => !c.is_evolved)
    .map((c) => {
      const i18n = i18nByKey.get(c.key)
      const ru = i18n ? pickRu(i18n) : { name: '', desc: '' }
      return {
        key: c.key,
        id: c.id,
        elixir: c.elixir,
        type: normalizeType(c.type),
        rarity: normalizeRarity(c.rarity),
        arena: c.arena,
        nameEn: c.name,
        nameRu: ru.name || c.name,
        descRu: ru.desc || c.description,
        descEn: c.description,
        imageUrl: `${IMAGE_BASE}/${c.key}.png`,
      }
    })

  merged.sort((a, b) => a.nameRu.localeCompare(b.nameRu, 'ru'))

  const outPath = path.join(ROOT, 'src', 'data', 'cardsCatalog.json')
  fs.writeFileSync(outPath, JSON.stringify(merged, null, 0), 'utf8')
  console.log(`Wrote ${merged.length} cards -> ${outPath}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
