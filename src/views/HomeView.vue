<script setup lang="ts">
import { RouterLink } from 'vue-router'
import CardArt from '../components/CardArt.vue'
import { cardsCatalog, getCard } from '../data/catalog'
import { catalogRarityLabel, catalogTypeLabel } from '../utils/labels'

/** Подборка карт, часто упоминаемых в обсуждениях меты (демо-подборка). */
const featuredKeys = [
  'mega-knight',
  'hog-rider',
  'valkyrie',
  'musketeer',
  'fireball',
  'the-log',
  'zap',
  'cannon',
] as const

const featured = featuredKeys.map((k) => getCard(k)).filter(Boolean)

const quickLinks = [
  { to: '/cards', title: 'Каталог', desc: 'Фильтры по типу, редкости, эликсиру и арене.', icon: 'fa-layer-group' },
  { to: '/decks', title: 'Примеры колод', desc: 'Учебные сборки с разбором по той же модели, что конструктор.', icon: 'fa-chess' },
  { to: '/builder', title: 'Конструктор', desc: 'Соберите колоду и посмотрите оси оценки и синергии.', icon: 'fa-tools' },
  { to: '/events', title: 'События', desc: 'Демо-лента новостей и патчей (не официальный календарь).', icon: 'fa-calendar-alt' },
  { to: '/tips', title: 'Советы', desc: 'Короткие ориентиры по темпу и ошибкам.', icon: 'fa-lightbulb' },
  { to: '/guide', title: 'Справочник', desc: 'Термины и как устроена оценка на сайте.', icon: 'fa-book' },
] as const
</script>

<template>
  <section class="page-home">
    <header class="hero">
      <h1 class="hero-title">Clash Royale Info Hub</h1>
      <p class="hero-lead">
        Справочник по картам с данными RoyaleAPI, примеры колод и конструктор с многоосевой эвристической оценкой
        (натиск, защита, темп, гибкость). Удобно сравнивать идеи колод и учиться разбирать состав.
      </p>
      <div class="hero-stats">
        <div class="hero-stat">
          <span class="hero-stat-num">{{ cardsCatalog.length }}</span>
          <span class="hero-stat-label">карт в каталоге</span>
        </div>
        <div class="hero-stat">
          <span class="hero-stat-num">4×</span>
          <span class="hero-stat-label">оси анализа</span>
        </div>
        <div class="hero-stat">
          <span class="hero-stat-num">∞</span>
          <span class="hero-stat-label">комбинаций в конструкторе</span>
        </div>
      </div>
    </header>

    <h2 class="section-title">С чего начать</h2>
    <p class="section-sub muted">Перейдите в нужный раздел — переходы между страницами плавные, без резких скачков.</p>
    <div class="quick-link-grid">
      <RouterLink v-for="q in quickLinks" :key="q.to" :to="q.to" class="quick-link-card">
        <i class="fas" :class="q.icon" aria-hidden="true" />
        <span class="quick-link-title">{{ q.title }}</span>
        <span class="quick-link-desc">{{ q.desc }}</span>
      </RouterLink>
    </div>

    <h2 class="section-title">В центре меты</h2>
    <p class="section-sub muted">Восемь карт из подборки — частые кирпичики в колодах и обсуждениях.</p>
    <div class="card-row meta-grid">
      <article
        v-for="(c, i) in featured"
        :key="c!.key"
        class="card-preview anim-stagger"
        :style="{ '--d': i * 0.04 + 's' }"
      >
        <CardArt :src="c!.imageUrl" :alt="c!.nameRu" />
        <div class="card-preview-body">
          <div class="card-preview-head">
            <h3>{{ c!.nameRu }}</h3>
            <span class="badge">{{ catalogRarityLabel(c!.rarity) }}</span>
          </div>
          <p class="muted">
            {{ c!.elixir }} эл. · {{ catalogTypeLabel(String(c!.type)) }}
          </p>
          <p class="desc">{{ c!.descRu }}</p>
        </div>
      </article>
    </div>

    <div class="home-actions">
      <RouterLink to="/cards" class="btn-cta">Каталог карт</RouterLink>
      <RouterLink to="/builder" class="btn-cta ghost">Конструктор</RouterLink>
      <RouterLink to="/tips" class="btn-cta ghost">Советы</RouterLink>
      <RouterLink to="/guide" class="btn-cta ghost">Справочник</RouterLink>
    </div>

    <div class="home-note muted small">
      <p>
        Проект фанатский; тексты карт — из игры, изображения — из открытого набора RoyaleAPI. Баланс и мета в Clash
        Royale меняются — проверяйте патчи и играйте то, что вам комфортно.
      </p>
    </div>
  </section>
</template>
