<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
const menuOpen = ref(false)

const links = [
  { to: '/', label: 'Главная', icon: 'fa-home' },
  { to: '/cards', label: 'Карты', icon: 'fa-layer-group' },
  { to: '/decks', label: 'Колоды', icon: 'fa-chess' },
  { to: '/builder', label: 'Конструктор', icon: 'fa-tools' },
  { to: '/events', label: 'События', icon: 'fa-calendar-alt' },
  { to: '/tips', label: 'Советы', icon: 'fa-lightbulb' },
  { to: '/guide', label: 'Справочник', icon: 'fa-book' },
] as const

function activeClass(path: string) {
  return route.path === path ? 'nav-link active' : 'nav-link'
}

function closeMenu() {
  menuOpen.value = false
}
</script>

<template>
  <header>
    <div class="container header-content">
      <RouterLink to="/" class="logo" @click="closeMenu">
        <i class="fas fa-crown logo-icon" aria-hidden="true" />
        <span class="logo-text">CR Info Hub</span>
      </RouterLink>

      <button
        type="button"
        class="mobile-menu-btn"
        :aria-expanded="menuOpen"
        aria-label="Меню"
        @click="menuOpen = !menuOpen"
      >
        <i class="fas fa-bars" />
      </button>

      <nav class="nav-menu" :class="{ active: menuOpen }" id="navMenu">
        <RouterLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          :class="activeClass(l.to)"
          @click="closeMenu"
        >
          <i class="fas" :class="l.icon" />
          {{ l.label }}
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
