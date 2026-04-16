<script setup lang="ts">
import { computed, ref } from 'vue'
import CardArt from '../components/CardArt.vue'
import { cardsCatalog, getCard } from '../data/catalog'
import { analyzeDeck } from '../logic/deckAnalysis'
import type { DeckAnalysisBreakdown } from '../data/types'
import { catalogTypeLabel } from '../utils/labels'

const slots = ref<(string | null)[]>(Array.from({ length: 8 }, () => null))
const search = ref('')
const rarity = ref<string>('all')
const typeFilter = ref<string>('all')

const pickerCards = computed(() => {
  const q = search.value.toLowerCase().trim()
  return cardsCatalog.filter((c) => {
    if (rarity.value !== 'all' && c.rarity !== rarity.value) return false
    if (typeFilter.value !== 'all' && String(c.type).toLowerCase() !== typeFilter.value) return false
    if (!q) return true
    return c.nameRu.toLowerCase().includes(q) || c.key.includes(q)
  })
})

const pickedKeys = computed(() => slots.value.filter((x): x is string => !!x))

const analysis = computed(() => analyzeDeck(pickedKeys.value, getCard))

const breakdownRows = computed(() => {
  const b: DeckAnalysisBreakdown = analysis.value.breakdown
  return [
    { key: 'offense', label: 'Натиск / win-con', value: b.offense },
    { key: 'defense', label: 'Защита', value: b.defense },
    { key: 'tempo', label: 'Темп и цикл', value: b.tempo },
    { key: 'versatility', label: 'Гибкость состава', value: b.versatility },
  ] as const
})

function addCard(key: string) {
  if (slots.value.includes(key)) return
  const i = slots.value.findIndex((s) => s === null)
  if (i === -1) return
  slots.value[i] = key
}

function removeAt(i: number) {
  slots.value[i] = null
}

function clearDeck() {
  slots.value = Array.from({ length: 8 }, () => null)
}

function fillRandom() {
  clearDeck()
  const pool = [...cardsCatalog].sort(() => Math.random() - 0.5)
  for (let i = 0; i < 8; i++) slots.value[i] = pool[i].key
}
</script>

<template>
  <section class="builder">
    <header class="page-head">
      <h1>Конструктор колоды</h1>
      <p class="muted">
        Соберите 8 карт. Оценка строится из четырёх осей (натиск, защита, темп, гибкость), штрафов за дыры в
        комплекте и бонусов за известные пары из справочника синергий. Это эвристика, не предсказание ладдера.
      </p>
    </header>

    <div class="builder-layout">
      <div class="builder-slots">
        <h2 class="h3">Ваша колода</h2>
        <div class="slots-grid">
          <button
            v-for="(slot, i) in slots"
            :key="i"
            type="button"
            class="slot"
            :class="{ filled: slot }"
            @click="slot ? removeAt(i) : null"
          >
            <template v-if="slot && getCard(slot)">
              <CardArt :src="getCard(slot)!.imageUrl" :alt="getCard(slot)!.nameRu" />
              <span class="slot-name">{{ getCard(slot)!.nameRu }}</span>
            </template>
            <span v-else class="slot-empty">{{ i + 1 }}</span>
          </button>
        </div>
        <div class="slot-actions">
          <button type="button" class="btn secondary" @click="clearDeck">Очистить</button>
          <button type="button" class="btn secondary" @click="fillRandom">Случайная колода</button>
        </div>
        <p class="muted small">Нажмите на слот с картой, чтобы убрать её.</p>
      </div>

      <div class="builder-analysis analysis-panel">
        <h2 class="h3">Анализ</h2>
        <div class="score-card score-card--rich">
          <div class="score-row">
            <span class="grade-pill" :data-grade="analysis.grade">{{ analysis.grade }}</span>
            <div>
              <div class="score-num">{{ analysis.score }}</div>
              <div class="score-label">комплексная оценка</div>
            </div>
          </div>
          <div class="score-style">{{ analysis.style }}</div>
        </div>

        <div class="analysis-metrics muted small">
          <span>Средний эликсир: <strong class="text-bright">{{ analysis.avgElixir }}</strong></span>
          <span
            >Цикл (4 дешевле): <strong class="text-bright">{{ analysis.cycleFour }}</strong> эл.</span
          >
        </div>

        <p class="muted tiny analysis-hint">
          Чем ниже сумма четырёх самых дешёвых карт, тем быстрее вы можете вернуть нужную карту в руку (при равном
          скилле).
        </p>

        <div class="breakdown-list" role="list">
          <div v-for="row in breakdownRows" :key="row.key" class="breakdown-row" role="listitem">
            <div class="breakdown-label">
              <span>{{ row.label }}</span>
              <span class="breakdown-val">{{ row.value }}</span>
            </div>
            <div class="meter" :aria-valuenow="row.value" aria-valuemin="0" aria-valuemax="100" role="meter">
              <div class="meter-fill" :style="{ width: row.value + '%' }" />
            </div>
          </div>
        </div>

        <p class="muted small">
          Войска: {{ analysis.counts.troop }} · Заклинания: {{ analysis.counts.spell }} · Здания:
          {{ analysis.counts.building }}
        </p>

        <div v-if="analysis.synergyHits.length" class="synergy-block">
          <h3 class="h4">Синергии в колоде</h3>
          <ul class="bullets synergy-list">
            <li v-for="(s, i) in analysis.synergyHits" :key="i">{{ s }}</li>
          </ul>
        </div>

        <div v-if="analysis.recommendations.length" class="rec-block">
          <h3 class="h4">Рекомендации</h3>
          <ul class="bullets rec-list">
            <li v-for="(r, i) in analysis.recommendations" :key="i">{{ r }}</li>
          </ul>
        </div>

        <ul v-if="analysis.strengths.length" class="bullets">
          <li v-for="(s, i) in analysis.strengths" :key="'s' + i">{{ s }}</li>
        </ul>
        <ul v-if="analysis.weaknesses.length" class="bullets weak">
          <li v-for="(s, i) in analysis.weaknesses" :key="'w' + i">{{ s }}</li>
        </ul>
        <h3 class="h4">Замечания</h3>
        <ul class="issues">
          <li v-for="(it, i) in analysis.issues" :key="i" :class="'lvl-' + it.level">{{ it.text }}</li>
        </ul>
      </div>
    </div>

    <div class="picker">
      <h2 class="h3">Все карты</h2>
      <div class="toolbar">
        <input v-model="search" type="search" class="input grow" placeholder="Поиск…" />
        <select v-model="rarity" class="select">
          <option value="all">Редкость</option>
          <option value="common">Обычная</option>
          <option value="rare">Редкая</option>
          <option value="epic">Эпическая</option>
          <option value="legendary">Легендарная</option>
          <option value="champion">Чемпион</option>
        </select>
        <select v-model="typeFilter" class="select">
          <option value="all">Тип</option>
          <option value="troop">Войска</option>
          <option value="spell">Заклинания</option>
          <option value="building">Здания</option>
        </select>
      </div>
      <div class="picker-grid">
        <button
          v-for="c in pickerCards"
          :key="c.key"
          type="button"
          class="picker-item"
          :disabled="pickedKeys.length >= 8 || pickedKeys.includes(c.key)"
          @click="addCard(c.key)"
        >
          <CardArt :src="c.imageUrl" :alt="c.nameRu" />
          <span class="picker-name">{{ c.nameRu }}</span>
          <span class="muted tiny">{{ c.elixir }} эл. · {{ catalogTypeLabel(String(c.type)) }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
