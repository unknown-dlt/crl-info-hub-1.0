import { createApp } from 'vue'
import './assets/main.css'
import App from './App.vue'
import router from './router'

router.afterEach((to) => {
  const t = to.meta.title as string | undefined
  document.title = t ? `${t} | CR Info Hub` : 'Clash Royale Info Hub'
})

createApp(App).use(router).mount('#app')
