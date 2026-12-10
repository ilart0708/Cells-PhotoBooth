import { createRouter, createWebHistory } from 'vue-router'

// All views are lazy loaded. Auth guards for /admin/* arrive in M3.
const routes = [
  { path: '/', redirect: { name: 'booth' } },
  {
    path: '/booth',
    name: 'booth',
    component: () => import('@/views/booth/IdleView.vue'),
  },
  {
    path: '/admin/login',
    name: 'admin-login',
    component: () => import('@/views/admin/LoginView.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
  },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
