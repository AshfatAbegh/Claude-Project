import { defineStore } from 'pinia'

const STORAGE_KEY = 'stocky-theme'
const VALID_MODES = ['light', 'dark', 'system']

function systemPrefersDark() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches === true
  )
}

function applyTheme(resolvedTheme) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = resolvedTheme
}

export const useThemeStore = defineStore('theme', {
  state: () => ({
    mode: 'system',
  }),
  getters: {
    resolvedTheme: (state) =>
      state.mode === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : state.mode,
  },
  actions: {
    init() {
      const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
      this.mode = VALID_MODES.includes(stored) ? stored : 'system'
      applyTheme(this.resolvedTheme)

      if (typeof window !== 'undefined') {
        window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
          if (this.mode === 'system') applyTheme(this.resolvedTheme)
        })
      }
    },

    setMode(mode) {
      if (!VALID_MODES.includes(mode)) return
      this.mode = mode
      if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, mode)
      applyTheme(this.resolvedTheme)
    },
  },
})
