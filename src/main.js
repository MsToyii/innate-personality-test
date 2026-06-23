import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import './style.css'

import Home from './pages/Home.vue'
import BirthInfo from './pages/BirthInfo.vue'
import Quiz from './pages/Quiz.vue'
import Loading from './pages/Loading.vue'
import Result from './pages/Result.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/birth', name: 'BirthInfo', component: BirthInfo },
  { path: '/quiz', name: 'Quiz', component: Quiz },
  { path: '/loading', name: 'Loading', component: Loading },
  { path: '/result', name: 'Result', component: Result }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

const app = createApp(App)
app.use(router)
app.mount('#app')
