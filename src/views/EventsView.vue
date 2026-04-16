<script setup lang="ts">
import { computed, ref } from 'vue'
import EventCard from '../components/EventCard.vue'
import { eventsData } from '../data/events'
import type { EventKind, EventStatus } from '../data/types'

const category = ref<'all' | EventKind>('all')
const statusFilter = ref<'all' | EventStatus>('all')
const priorityFilter = ref<'all' | 'high' | 'medium' | 'low'>('all')
const searchRaw = ref('')

const highlights = computed(() => {
  const t = eventsData.filter((e) => e.type === 'tournaments').length
  const n = eventsData.filter((e) => e.type === 'news').length
  const u = eventsData.filter((e) => e.type === 'updates').length
  const b = eventsData.filter((e) => e.type === 'balance').length
  return { t, n, u, b }
})

const filtered = computed(() => {
  let list = eventsData
  if (category.value !== 'all') {
    list = list.filter((e) => e.type === category.value)
  }
  if (statusFilter.value !== 'all') {
    list = list.filter((e) => e.status === statusFilter.value)
  }
  if (priorityFilter.value !== 'all') {
    list = list.filter((e) => e.priority === priorityFilter.value)
  }
  const q = searchRaw.value.toLowerCase().trim()
  if (q) {
    list = list.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        (e.location && e.location.toLowerCase().includes(q)) ||
        (e.player && e.player.toLowerCase().includes(q)) ||
        (e.streamer && e.streamer.toLowerCase().includes(q)),
    )
  }

  const featured = list.filter((e) => e.featured)
  const rest = list.filter((e) => !e.featured)
  return { featured, rest, list }
})

/** Демо-календарь (апрель 2026), под «сегодня» — 16.04.2026. */
const calendarDays = [
  { name: 'Сегодня', num: '16', ev: '3 события', active: true },
  { name: 'Завтра', num: '17', ev: '5 событий', active: false },
  { name: 'Сб', num: '18', ev: '2 события', active: false },
  { name: 'Вс', num: '19', ev: '4 события', active: false },
  { name: 'Пн', num: '20', ev: '6 событий', active: false },
] as const

const categories = [
  { id: 'all', label: 'Все события', icon: 'fa-star' },
  { id: 'tournaments', label: 'Турниры', icon: 'fa-trophy' },
  { id: 'news', label: 'Новости', icon: 'fa-bullhorn' },
  { id: 'updates', label: 'Обновления', icon: 'fa-sync-alt' },
  { id: 'balance', label: 'Баланс', icon: 'fa-balance-scale' },
  { id: 'esports', label: 'Киберспорт', icon: 'fa-gamepad' },
] as const
</script>

<template>
  <section>
    <header class="page-head">
      <h1>События и новости</h1>
      <p class="muted">
        Демонстрационная лента: даты и тексты вымышлены. Для актуальных новостей смотрите официальные каналы
        Supercell.
      </p>
    </header>

    <div class="event-highlights">
      <h3 class="h3">Статистика по типам в примере</h3>
      <div class="highlights-grid">
        <div class="highlight-card">
          <div class="highlight-icon"><i class="fas fa-trophy" /></div>
          <div class="highlight-title">Турниры</div>
          <div class="highlight-value">{{ highlights.t }}</div>
        </div>
        <div class="highlight-card">
          <div class="highlight-icon"><i class="fas fa-bullhorn" /></div>
          <div class="highlight-title">Новости</div>
          <div class="highlight-value">{{ highlights.n }}</div>
        </div>
        <div class="highlight-card">
          <div class="highlight-icon"><i class="fas fa-sync-alt" /></div>
          <div class="highlight-title">Обновления</div>
          <div class="highlight-value">{{ highlights.u }}</div>
        </div>
        <div class="highlight-card">
          <div class="highlight-icon"><i class="fas fa-balance-scale" /></div>
          <div class="highlight-title">Баланс</div>
          <div class="highlight-value">{{ highlights.b }}</div>
        </div>
      </div>
    </div>

    <div class="calendar-section">
      <h3 class="h3">Сетка дней (демо)</h3>
      <div class="calendar-grid">
        <div v-for="d in calendarDays" :key="d.num" class="calendar-day" :class="{ active: d.active }">
          <div class="day-name">{{ d.name }}</div>
          <div class="day-number">{{ d.num }}</div>
          <div class="day-events">{{ d.ev }}</div>
        </div>
      </div>
    </div>

    <div class="filter-section">
      <div class="filter-group">
        <div class="filter-item">
          <label class="filter-label" for="evStatus">Статус</label>
          <select id="evStatus" v-model="statusFilter" class="filter-select">
            <option value="all">Все статусы</option>
            <option value="upcoming">Предстоящие</option>
            <option value="ongoing">Текущие</option>
            <option value="completed">Завершённые</option>
            <option value="announced">Анонсированные</option>
          </select>
        </div>
        <div class="filter-item">
          <label class="filter-label" for="evPri">Приоритет</label>
          <select id="evPri" v-model="priorityFilter" class="filter-select">
            <option value="all">Любой</option>
            <option value="high">Высокий</option>
            <option value="medium">Средний</option>
            <option value="low">Низкий</option>
          </select>
        </div>
        <div class="search-box">
          <i class="fas fa-search search-icon" />
          <input v-model="searchRaw" type="search" class="search-input" placeholder="Поиск событий..." />
        </div>
      </div>
    </div>

    <div class="event-categories">
      <button
        v-for="c in categories"
        :key="c.id"
        type="button"
        class="event-category"
        :class="{ active: category === c.id }"
        :data-category="c.id"
        @click="category = c.id"
      >
        <i class="fas" :class="c.icon" /> {{ c.label }}
      </button>
    </div>

    <div class="event-content">
      <div v-if="filtered.list.length === 0" class="empty-state">
        <i class="fas fa-search" />
        <h3>События не найдены</h3>
        <p>Измените фильтры или поиск.</p>
      </div>
      <div v-else class="events-grid">
        <EventCard v-for="e in filtered.featured" :key="`f-${e.id}`" :event="e" featured />
        <EventCard v-for="e in filtered.rest" :key="e.id" :event="e" />
      </div>
    </div>
  </section>
</template>
