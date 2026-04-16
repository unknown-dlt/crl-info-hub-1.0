<script setup lang="ts">
import type { CrEvent } from '../data/types'
import { eventTypeColor } from '../utils/eventColors'
import { eventKindLabel, eventStatusLabel, priorityLabel } from '../utils/labels'

const props = defineProps<{
  event: CrEvent
  featured?: boolean
}>()

function headerStyle() {
  const c = eventTypeColor(props.event.type)
  return {
    background: `linear-gradient(135deg, ${c}80, ${c}40)`,
  }
}

function priorityClass() {
  const p = props.event.priority
  return p === 'high' ? 'priority-high' : p === 'medium' ? 'priority-medium' : 'priority-low'
}
</script>

<template>
  <article class="event-card fade-in" :class="{ 'featured-event': featured }" style="position: relative">
    <div v-if="featured" class="featured-badge">Главное событие</div>

    <div class="event-header" :style="headerStyle()">
      <div class="event-date">{{ event.date }}</div>
      <span class="event-type" :class="`type-${event.type}`">{{ eventKindLabel(event.type) }}</span>
      <h3 class="event-title">{{ event.title }}</h3>
      <p v-if="event.subtitle" class="event-subtitle" style="color: var(--medium-gray); font-size: 0.9rem">
        {{ event.subtitle }}
      </p>
    </div>

    <div class="event-body">
      <p class="event-description">{{ event.description }}</p>

      <div v-if="event.details" class="event-details">
        <div v-if="event.details.prize" class="detail-item">
          <i class="fas fa-gem detail-icon" />
          <span>Призовой фонд: {{ event.details.prize }}</span>
        </div>
        <div v-if="event.details.teams" class="detail-item">
          <i class="fas fa-users detail-icon" />
          <span>Участники: {{ event.details.teams }}</span>
        </div>
        <div v-if="event.details.format" class="detail-item">
          <i class="fas fa-chess-board detail-icon" />
          <span>Формат: {{ event.details.format }}</span>
        </div>
        <div v-if="event.details.stream" class="detail-item">
          <i class="fas fa-video detail-icon" />
          <span>Трансляция: {{ event.details.stream }}</span>
        </div>
      </div>

      <div v-else-if="event.changes" class="event-details">
        <div class="detail-item"><i class="fas fa-exchange-alt detail-icon" />Изменения баланса:</div>
        <div v-for="(ch, i) in event.changes" :key="i" class="detail-item" style="margin-left: 1.5rem; font-size: 0.85rem">
          • {{ ch }}
        </div>
      </div>

      <div v-else-if="Array.isArray(event.rewards)" class="event-details">
        <div class="detail-item"><i class="fas fa-gift detail-icon" />Награды:</div>
        <div v-for="(r, i) in event.rewards" :key="i" class="detail-item" style="margin-left: 1.5rem; font-size: 0.85rem">
          • {{ r }}
        </div>
      </div>

      <div v-else-if="event.stats" class="event-details">
        <div v-if="event.stats.rarity" class="detail-item">
          <i class="fas fa-star detail-icon" />Редкость: {{ event.stats.rarity }}
        </div>
        <div v-if="event.stats.elixir" class="detail-item">
          <i class="fas fa-tint detail-icon" />Эликсир: {{ event.stats.elixir }}
        </div>
        <div v-if="event.stats.type" class="detail-item">
          <i class="fas fa-layer-group detail-icon" />Тип: {{ event.stats.type }}
        </div>
        <div v-if="event.stats.release" class="detail-item">
          <i class="fas fa-calendar-day detail-icon" />Релиз: {{ event.stats.release }}
        </div>
      </div>

      <div v-else-if="event.fixes" class="event-details">
        <div class="detail-item"><i class="fas fa-bug detail-icon" />Исправления:</div>
        <div v-for="(fx, i) in event.fixes" :key="i" class="detail-item" style="margin-left: 1.5rem; font-size: 0.85rem">
          • {{ fx }}
        </div>
      </div>

      <div v-if="event.location" class="detail-item">
        <i class="fas fa-map-marker-alt detail-icon" />Место: {{ event.location }}
      </div>
      <div v-if="event.entry" class="detail-item">
        <i class="fas fa-ticket-alt detail-icon" />Вход: {{ event.entry }}
      </div>
      <div v-if="event.prize && !event.details" class="detail-item">
        <i class="fas fa-award detail-icon" />Приз: {{ event.prize }}
      </div>
      <div v-if="event.player" class="detail-item">
        <i class="fas fa-user detail-icon" />Игрок: {{ event.player }}
      </div>
      <div v-if="event.region" class="detail-item">
        <i class="fas fa-globe detail-icon" />Регион: {{ event.region }}
      </div>
      <div v-if="event.format" class="detail-item">
        <i class="fas fa-chess detail-icon" />Формат: {{ event.format }}
      </div>
      <div v-if="typeof event.rewards === 'string'" class="detail-item">
        <i class="fas fa-gift detail-icon" />Награды: {{ event.rewards }}
      </div>
      <div v-if="event.streamer" class="detail-item">
        <i class="fas fa-user-circle detail-icon" />Стример: {{ event.streamer }}
      </div>
      <div v-if="event.platform" class="detail-item">
        <i class="fas fa-desktop detail-icon" />Платформа: {{ event.platform }}
      </div>
      <div v-if="event.features" class="event-details">
        <div class="detail-item"><i class="fas fa-list detail-icon" />Функции:</div>
        <div v-for="(f, i) in event.features" :key="i" class="detail-item" style="margin-left: 1.5rem; font-size: 0.85rem">
          • {{ f }}
        </div>
      </div>
      <div v-if="event.highlights" class="event-details">
        <div class="detail-item"><i class="fas fa-star detail-icon" />Хайлайты:</div>
        <div v-for="(h, i) in event.highlights" :key="i" class="detail-item" style="margin-left: 1.5rem; font-size: 0.85rem">
          • {{ h }}
        </div>
      </div>
    </div>

    <div class="event-footer">
      <span class="event-status" :class="`status-${event.status}`">{{ eventStatusLabel(event.status) }}</span>
      <div class="event-priority" :class="priorityClass()">
        <i class="fas fa-exclamation-circle" />
        Приоритет: {{ priorityLabel(event.priority) }}
      </div>
    </div>
  </article>
</template>
