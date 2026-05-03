import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import PetDetailView from '../views/PetDetailView.vue'
import CluesView from '../views/CluesView.vue'
import MatchesView from '../views/MatchesView.vue'
import ContactRecordsView from '../views/ContactRecordsView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: '首页 - 爱心寻宠' }
  },
  {
    path: '/pet/:id',
    name: 'pet-detail',
    component: PetDetailView,
    meta: { title: '宠物详情 - 爱心寻宠' }
  },
  {
    path: '/clues',
    name: 'clues',
    component: CluesView,
    meta: { title: '目击线索 - 爱心寻宠' }
  },
  {
    path: '/matches',
    name: 'matches',
    component: MatchesView,
    meta: { title: '疑似匹配 - 爱心寻宠' }
  },
  {
    path: '/contacts',
    name: 'contacts',
    component: ContactRecordsView,
    meta: { title: '联系记录 - 爱心寻宠' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  document.title = to.meta.title || '爱心寻宠'
  next()
})

export default router
