<script setup lang="ts">
import { computed, ref } from 'vue'
import CardArt from '../components/CardArt.vue'
import { cardsCatalog } from '../data/catalog'
import type { CatalogCard } from '../data/types'
import { catalogRarityLabel, catalogTypeLabel } from '../utils/labels'

const search = ref('')
const rarity = ref<string>('all')
const typeFilter = ref<string>('all')
const elixir = ref<string>('all')
const arenaMax = ref<string>('all')

const rarities = ['common', 'rare', 'epic', 'legendary', 'champion']

const filtered = computed(() => {
  const q = search.value.toLowerCase().trim()
  return cardsCatalog.filter((c) => {
    if (rarity.value !== 'all' && c.rarity !== rarity.value) return false
    if (typeFilter.value !== 'all' && String(c.type).toLowerCase() !== typeFilter.value) return false
    if (elixir.value !== 'all' && String(c.elixir) !== elixir.value) return false
    if (arenaMax.value !== 'all') {
      const max = parseInt(arenaMax.value, 10)
      if (c.arena > max) return false
    }
    if (!q) return true
    return (
      c.nameRu.toLowerCase().includes(q) ||
      c.nameEn.toLowerCase().includes(q) ||
      c.descRu.toLowerCase().includes(q) ||
      c.key.toLowerCase().includes(q)
    )
  })
})

function openDetail(c: CatalogCard) {
  detail.value = c
}

const detail = ref<CatalogCard | null>(null)
</script>

<template>
  <section>
    <header class="page-head">
      <h1>Карты</h1>
      <p class="muted">
        {{ cardsCatalog.length }} карт из открытого датасета RoyaleAPI. Описания и названия — официальные
        русские строки из игры (на момент обновления данных).
      </p>
    </header>

    <div class="info-panel">
      <p>
        Нажмите на карту, чтобы открыть карточку с типом, редкостью, ареной и полным описанием. Используйте фильтры,
        чтобы сузить выбор под колоду или задание — например, только заклинания до 3 эликсира или карты с арены не
        выше выбранной.
      </p>
    </div>

    <div class="toolbar">
      <input v-model="search" type="search" class="input" placeholder="Поиск по названию, ключу, описанию…" />
      <select v-model="rarity" class="select">
        <option value="all">Любая редкость</option>
        <option v-for="r in rarities" :key="r" :value="r">{{ catalogRarityLabel(r) }}</option>
      </select>
      <select v-model="typeFilter" class="select">
        <option value="all">Любой тип</option>
        <option value="troop">Войска</option>
        <option value="spell">Заклинания</option>
        <option value="building">Здания</option>
      </select>
      <select v-model="elixir" class="select">
        <option value="all">Эликсир</option>
        <option v-for="n in 10" :key="n" :value="String(n)">{{ n }}</option>
      </select>
      <select v-model="arenaMax" class="select" title="Арена не выше">
        <option value="all">Любая арена</option>
        <option v-for="a in 17" :key="a" :value="String(a)">≤ арена {{ a }}</option>
      </select>
    </div>

    <p class="toolbar-meta muted">Показано: {{ filtered.length }}</p>

    <div class="catalog-grid">
      <button
        v-for="c in filtered"
        :key="c.key"
        type="button"
        class="catalog-card"
        @click="openDetail(c)"
      >
        <CardArt :src="c.imageUrl" :alt="c.nameRu" />
        <div class="catalog-card-info">
          <span class="catalog-name">{{ c.nameRu }}</span>
          <span class="muted small">{{ c.elixir }} эл.</span>
        </div>
      </button>
    </div>

    <p v-if="filtered.length === 0" class="empty">Ничего не найдено — ослабьте фильтры.</p>

    <Teleport to="body">
      <div v-if="detail" class="modal-backdrop" @click.self="detail = null">
        <div class="modal" role="dialog" aria-modal="true">
          <button type="button" class="modal-close" @click="detail = null">×</button>
          <div class="modal-layout">
            <CardArt class="modal-art" :src="detail.imageUrl" :alt="detail.nameRu" />
            <div>
              <h2>{{ detail.nameRu }}</h2>
              <p class="muted">{{ detail.nameEn }}</p>
              <ul class="facts">
                <li><strong>Эликсир:</strong> {{ detail.elixir }}</li>
                <li><strong>Тип:</strong> {{ catalogTypeLabel(String(detail.type)) }}</li>
                <li><strong>Редкость:</strong> {{ catalogRarityLabel(detail.rarity) }}</li>
                <li><strong>Арена:</strong> {{ detail.arena }}</li>
                <li><strong>Ключ API:</strong> <code>{{ detail.key }}</code></li>
                <li><strong>ID:</strong> {{ detail.id }}</li>
              </ul>
              <p class="desc">{{ detail.descRu }}</p>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </section>
</template>
