import { createRouter, createWebHistory } from 'vue-router'

const HomeView = () => import('../views/HomeView.vue')
const CardsView = () => import('../views/CardsView.vue')
const DecksView = () => import('../views/DecksView.vue')
const BuilderView = () => import('../views/BuilderView.vue')
const EventsView = () => import('../views/EventsView.vue')
const TipsView = () => import('../views/TipsView.vue')
const GuideView = () => import('../views/GuideView.vue')

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(_to, _from, saved) {
    if (saved) return saved
    return { top: 0, behavior: 'smooth' as ScrollBehavior }
  },
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'Главная' } },
    { path: '/cards', name: 'cards', component: CardsView, meta: { title: 'Карты' } },
    { path: '/decks', name: 'decks', component: DecksView, meta: { title: 'Колоды' } },
    { path: '/builder', name: 'builder', component: BuilderView, meta: { title: 'Конструктор' } },
    { path: '/events', name: 'events', component: EventsView, meta: { title: 'События' } },
    { path: '/tips', name: 'tips', component: TipsView, meta: { title: 'Советы' } },
    { path: '/guide', name: 'guide', component: GuideView, meta: { title: 'Справочник' } },
  ],
})
