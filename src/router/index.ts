import { createRouter, createWebHistory } from 'vue-router';
import Layout from '../layout/index.vue';
import { useUserStore } from '../store/user';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      component: () => import('../views/login/index.vue'),
    },
    {
      path: '/register',
      component: () => import('../views/register/index.vue'),
    },
    {
      path: '/',
      component: Layout,
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          component: () => import('../views/dashboard/index.vue'),
          meta: { title: '控制台' }
        },
        {
          path: 'market',
          component: () => import('../views/market/index.vue'),
          meta: { title: '数据市场' }
        },
        {
          path: 'assets',
          component: () => import('../views/assets/index.vue'),
          meta: { title: '我的资产' }
        },
        {
          path: 'orders',
          component: () => import('../views/orders/index.vue'),
          meta: { title: '交易订单' }
        },
        {
          path: 'evidence',
          component: () => import('../views/evidence/index.vue'),
          meta: { title: '区块链存证' }
        },
        {
          path: 'projects',
          component: () => import('../views/projects/index.vue'),
          meta: { title: '科研项目' }
        },
        {
          path: 'profile',
          component: () => import('../views/profile/index.vue'),
          meta: { title: '个人中心' }
        },
        {
            path: 'system',
            component: () => import('../views/system/index.vue'),
            meta: { title: '系统管理', roles: ['ADMIN'] }
        }
      ],
    },
  ],
});

router.beforeEach(async (to, _from, next) => {
  const token = localStorage.getItem('token');
  const userStore = useUserStore();

  if (to.path === '/login' || to.path === '/register') {
    next();
  } else {
    if (!token) {
      next('/login');
    } else {
      // Ensure user info and roles are loaded
      if (userStore.roles.length === 0) {
        try {
          await userStore.getUserInfo();
        } catch (error) {
          localStorage.removeItem('token');
          next('/login');
          return;
        }
      }

      // Role-based access control (RBAC)
      if (to.meta.roles) {
        const routeRoles = to.meta.roles as string[];
        const hasRole = userStore.roles.some((role: string) => routeRoles.includes(role));
        if (hasRole) {
          next();
        } else {
          // If not authorized, redirect to dashboard or 403
          next('/dashboard');
        }
      } else {
        next();
      }
    }
  }
});

export default router;
