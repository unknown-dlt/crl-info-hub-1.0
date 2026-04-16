<script setup lang="ts">
import { computed, ref } from 'vue'
import CardArt from '../components/CardArt.vue'
import { getCard } from '../data/catalog'
import { analyzeDeck } from '../logic/deckAnalysis'
import { decksData } from '../data/decks'
import type { DeckDifficulty, DeckType } from '../data/types'
import { deckTypeLabel, difficultyLabel } from '../utils/labels'

const category = ref<string>('all')
const typeFilter = ref<'all' | DeckType>('all')
const difficultyFilter = ref<'all' | DeckDifficulty>('all')
const searchRaw = ref('')

const overview = computed(() => {
  const n = decksData.length
  const avgElixir = decksData.reduce((s, d) => s + d.elixir, 0) / n
  const bestWin = Math.max(...decksData.map((d) => d.winRate))
  const pop = Math.round(decksData.reduce((s, d) => s + d.popularity, 0) / n)
  return { total: n, avgElixir: avgElixir.toFixed(1), bestWin, pop }
})

const filtered = computed(() => {
  let list = decksData

  if (category.value !== 'all') {
    if (category.value === 'easy' || category.value === 'medium' || category.value === 'hard') {
      list = list.filter((d) => d.difficulty === category.value)
    } else {
      list = list.filter((d) => d.type === category.value)
    }
  }

  if (typeFilter.value !== 'all') list = list.filter((d) => d.type === typeFilter.value)
  if (difficultyFilter.value !== 'all') list = list.filter((d) => d.difficulty === difficultyFilter.value)

  const q = searchRaw.value.toLowerCase().trim()
  if (q) {
    list = list.filter((d) => {
      const cardNames = d.cardKeys.map((k) => getCard(k)?.nameRu ?? '').join(' ')
      return (
        d.name.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.strategy.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q)) ||
        cardNames.toLowerCase().includes(q)
      )
    })
  }

  return list
})

const rows = computed(() =>
  filtered.value.map((deck) => ({
    deck,
    analysis: analyzeDeck(deck.cardKeys, getCard),
  })),
)

const categories = [
  { id: 'all', label: 'Все' },
  { id: 'easy', label: 'Лёгкие' },
  { id: 'medium', label: 'Средние' },
  { id: 'hard', label: 'Сложные' },
  { id: 'beatdown', label: 'Битдаун' },
  { id: 'control', label: 'Контроль' },
  { id: 'cycle', label: 'Цикл' },
] as const

</script>

<template>
  <section>
    <header class="page-head">
      <h1>Примеры колод</h1>
      <p class="muted">
        Учебные колоды с картинками из каталога. Оценка «синергии» справа — тот же эвристический анализ, что в
        конструкторе.
      </p>
    </header>

    <div class="stats-row">
      <div class="stat-pill">Всего: {{ overview.total }}</div>
      <div class="stat-pill">Средний эликсир: {{ overview.avgElixir }}</div>
      <div class="stat-pill">Лучший винрейт: {{ overview.bestWin }}%</div>
      <div class="stat-pill">Популярность (средн.): {{ overview.pop }}%</div>
    </div>

    <div class="toolbar">
      <select v-model="typeFilter" class="select">
        <option value="all">Тип колоды</option>
        <option value="beatdown">Битдаун</option>
        <option value="control">Контроль</option>
        <option value="cycle">Цикл</option>
        <option value="siege">Осада</option>
        <option value="bait">Бэйт</option>
      </select>
      <select v-model="difficultyFilter" class="select">
        <option value="all">Сложность</option>
        <option value="easy">Лёгкая</option>
        <option value="medium">Средняя</option>
        <option value="hard">Сложная</option>
      </select>
      <input v-model="searchRaw" type="search" class="input grow" placeholder="Поиск…" />
    </div>

    <div class="chips">
      <button
        v-for="c in categories"
        :key="c.id"
        type="button"
        class="chip"
        :class="{ active: category === c.id }"
        @click="category = c.id"
      >
        {{ c.label }}
      </button>
    </div>

    <div class="deck-list">
      <article v-for="{ deck, analysis } in rows" :key="deck.id" class="deck-block">
        <div class="deck-block-head">
          <div>
            <h2>{{ deck.name }}</h2>
            <p class="muted small">{{ deck.description }}</p>
          </div>
          <div class="deck-badges">
            <span class="badge">{{ deckTypeLabel(deck.type) }}</span>
            <span class="badge soft">{{ difficultyLabel(deck.difficulty) }}</span>
            <span class="badge accent">★ {{ deck.rating }}</span>
          </div>
        </div>

        <div class="deck-cards-row">
          <div v-for="k in deck.cardKeys" :key="k" class="deck-mini">
            <CardArt v-if="getCard(k)" :src="getCard(k)!.imageUrl" :alt="getCard(k)!.nameRu" />
            <span class="tiny">{{ getCard(k)?.nameRu ?? k }}</span>
          </div>
        </div>

        <p class="strategy">{{ deck.strategy }}</p>

        <div class="deck-foot">
          <span>{{ deck.winRate }}% винрейт · {{ deck.popularity }}% популярность · {{ deck.elixir }} ср. эликсир</span>
          <div class="tags">
            <span v-for="t in deck.tags" :key="t" class="tag">{{ t }}</span>
          </div>
        </div>

        <aside class="analysis-inline">
          <div class="analysis-inline-head">
            <span class="grade-pill grade-pill--sm" :data-grade="analysis.grade">{{ analysis.grade }}</span>
            <strong>Анализ:</strong>
            {{ analysis.score }}/100 · «{{ analysis.style }}» · цикл₄ {{ analysis.cycleFour }} эл.
          </div>
          <div class="analysis-mini-meters">
            <span title="Натиск">Н {{ analysis.breakdown.offense }}</span>
            <span title="Защита">З {{ analysis.breakdown.defense }}</span>
            <span title="Темп">Т {{ analysis.breakdown.tempo }}</span>
            <span title="Гибкость">Г {{ analysis.breakdown.versatility }}</span>
          </div>
          <ul class="issues-mini">
            <li v-for="(it, i) in analysis.issues.slice(0, 3)" :key="i">{{ it.text }}</li>
          </ul>
        </aside>
      </article>

      <p v-if="rows.length === 0" class="empty">Ничего не найдено.</p>
    </div>
  </section>
</template>
