<script setup lang="ts">
import { RouterLink } from 'vue-router'

const links = [
  { to: '/', label: 'Главная' },
  { to: '/cards', label: 'Карты' },
  { to: '/decks', label: 'Колоды' },
  { to: '/builder', label: 'Конструктор' },
  { to: '/events', label: 'События' },
  { to: '/tips', label: 'Советы' },
  { to: '/guide', label: 'Справочник' },
] as const
</script>

<template>
  <footer>
    <div class="container">
      <div class="footer-content">
        <div class="logo footer-logo">
          <i class="fas fa-crown logo-icon" aria-hidden="true" />
          <span class="logo-text">CR Info Hub</span>
        </div>
        <nav class="footer-links" aria-label="Нижняя навигация">
          <RouterLink v-for="l in links" :key="l.to" :to="l.to" class="footer-link" active-class="active">
            {{ l.label }}
          </RouterLink>
        </nav>
      </div>
      <div class="copyright">
        <p>
          © {{ new Date().getFullYear() }} Clash Royale Info Hub. Clash Royale — товарный знак Supercell. Фанатский
          проект.
        </p>
      </div>
    </div>
  </footer>
</template>
