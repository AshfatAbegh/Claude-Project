<script setup>
import { useRouter, RouterLink, RouterView } from 'vue-router'

const router = useRouter()

const leftNavItems = [
  { to: '/', label: 'Today', icon: '🍽️' },
  { to: '/library', label: 'Library', icon: '📋' },
]

const rightNavItems = [{ to: '/settings', label: 'Settings', icon: '⚙️' }]
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <main class="flex-1 overflow-y-auto pb-28">
      <RouterView />
    </main>

    <div class="fixed bottom-0 left-0 right-0 pb-[env(safe-area-inset-bottom)]">
      <div class="relative">
        <nav
          class="flex w-full border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-lg"
        >
          <div class="flex flex-1 justify-around">
            <RouterLink
              v-for="item in leftNavItems"
              :key="item.to"
              :to="item.to"
              class="flex flex-col items-center gap-0.5 py-2.5 text-[11px] text-[var(--color-text-muted)]"
              active-class="text-[var(--color-primary)]"
            >
              <span class="text-lg leading-none">{{ item.icon }}</span>
              <span>{{ item.label }}</span>
            </RouterLink>
          </div>

          <div class="w-20 shrink-0" aria-hidden="true" />

          <div class="flex flex-1 justify-around">
            <RouterLink
              v-for="item in rightNavItems"
              :key="item.to"
              :to="item.to"
              class="flex flex-col items-center gap-0.5 py-2.5 text-[11px] text-[var(--color-text-muted)]"
              active-class="text-[var(--color-primary)]"
            >
              <span class="text-lg leading-none">{{ item.icon }}</span>
              <span>{{ item.label }}</span>
            </RouterLink>
          </div>
        </nav>

        <div
          class="absolute left-1/2 top-0 h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-lg"
          aria-hidden="true"
        />

        <button
          class="absolute left-1/2 top-0 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-b from-[var(--color-primary)] to-[var(--color-primary-dark)] text-white shadow-[0_8px_20px_rgba(22,163,74,0.4)] transition-transform active:scale-90"
          aria-label="Log food"
          @click="router.push('/log')"
        >
          <svg
            viewBox="0 0 24 24"
            class="h-7 w-7"
            fill="none"
            stroke="currentColor"
            stroke-width="2.75"
            stroke-linecap="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>
