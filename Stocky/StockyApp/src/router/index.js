import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppLayout from '@/layouts/AppLayout.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'
import LoginView from '@/views/LoginView.vue'
import SignupView from '@/views/SignupView.vue'
import OnboardingView from '@/views/OnboardingView.vue'
import DashboardView from '@/views/DashboardView.vue'
import FoodLibraryView from '@/views/FoodLibraryView.vue'
import LogFoodView from '@/views/LogFoodView.vue'
import SettingsView from '@/views/SettingsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      component: AuthLayout,
      meta: { requiresGuest: true },
      children: [{ path: '', name: 'login', component: LoginView }],
    },
    {
      path: '/signup',
      component: AuthLayout,
      meta: { requiresGuest: true },
      children: [{ path: '', name: 'signup', component: SignupView }],
    },
    {
      path: '/onboarding',
      name: 'onboarding',
      component: OnboardingView,
      meta: { requiresAuth: true },
    },
    {
      path: '/',
      component: AppLayout,
      meta: { requiresAuth: true, requiresProfile: true },
      children: [
        { path: '', name: 'dashboard', component: DashboardView },
        { path: 'library', name: 'library', component: FoodLibraryView },
        { path: 'log', name: 'log-food', component: LogFoodView },
        { path: 'settings', name: 'settings', component: SettingsView },
      ],
    },
  ],
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  if (!authStore.isReady) {
    await new Promise((resolve) => {
      const unwatch = authStore.$subscribe(() => {
        if (authStore.isReady) {
          unwatch()
          resolve()
        }
      })
      if (authStore.isReady) resolve()
    })
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login' }
  }

  if (to.meta.requiresGuest && authStore.isAuthenticated) {
    return { name: 'dashboard' }
  }

  if (to.meta.requiresProfile && authStore.needsOnboarding) {
    return { name: 'onboarding' }
  }

  return true
})

export default router
