// src/router/index.ts
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import LoginPage from '../views/LoginPage.vue';
import RegisterPage from '../views/RegisterPage.vue';
import ManagerHomePage from '../views/ManagerHomePage.vue'; // 引入 ManagerHomePage

const routes: Array<RouteRecordRaw> = [
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterPage,
  },
  {
    path: '/ManagerHomePage', // 工作人员主页路由
    name: 'ManagerHomePage',
    component: ManagerHomePage,
    meta: { requiresAuth: true } // 只有登录用户才能访问
  },
  {
    path: '/ai-page', // AI页面的独立路由
    name: 'AIPage',
    // 假设你有一个专门的 AI 页面组件
    component: () => import('../views/AIPage.vue'), // 懒加载
    meta: { requiresAuth: true }
  },
  {
    path: '/',
    redirect: '/login',
  },
  {
    path:'/NormalHomePage',
    name: 'NormalHomePage',
    component: () => import('../views/NormalHomePage.vue'), // 普通用户主页
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const loggedIn: string | null = localStorage.getItem('userToken');
  if (to.meta.requiresAuth && !loggedIn) {
    next('/login');
  } else {
    next();
  }
});

export default router;