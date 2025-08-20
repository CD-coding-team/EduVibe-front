import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
	{ path: '/', redirect: '/auth' },
	{ path: '/auth', name: 'Auth', component: () => import('../views/Auth.vue') },
]

const router = createRouter({
	history: createWebHistory(),
	routes,
})

export default router 