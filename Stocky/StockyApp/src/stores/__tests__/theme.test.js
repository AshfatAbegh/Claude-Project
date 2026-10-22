import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useThemeStore } from '../theme'

function mockMatchMedia(matches) {
  window.matchMedia = vi.fn().mockReturnValue({
    matches,
    addEventListener: vi.fn(),
  })
}

function mockLocalStorage() {
  const store = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  })
}

beforeEach(() => {
  setActivePinia(createPinia())
  mockLocalStorage()
  document.documentElement.removeAttribute('data-theme')
  mockMatchMedia(false)
})

describe('init', () => {
  it('defaults to system mode when nothing is stored', () => {
    const store = useThemeStore()
    store.init()
    expect(store.mode).toBe('system')
  })

  it('restores a previously saved mode from localStorage', () => {
    localStorage.setItem('stocky-theme', 'dark')
    const store = useThemeStore()
    store.init()
    expect(store.mode).toBe('dark')
  })

  it('ignores an invalid stored value and falls back to system', () => {
    localStorage.setItem('stocky-theme', 'rainbow')
    const store = useThemeStore()
    store.init()
    expect(store.mode).toBe('system')
  })

  it('applies the resolved theme to the document on init', () => {
    mockMatchMedia(true)
    const store = useThemeStore()
    store.init()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})

describe('resolvedTheme', () => {
  it('resolves "system" to "dark" when the OS prefers dark', () => {
    mockMatchMedia(true)
    const store = useThemeStore()
    store.mode = 'system'
    expect(store.resolvedTheme).toBe('dark')
  })

  it('resolves "system" to "light" when the OS prefers light', () => {
    mockMatchMedia(false)
    const store = useThemeStore()
    store.mode = 'system'
    expect(store.resolvedTheme).toBe('light')
  })

  it('returns the explicit mode when not "system"', () => {
    const store = useThemeStore()
    store.mode = 'dark'
    expect(store.resolvedTheme).toBe('dark')
  })
})

describe('setMode', () => {
  it('updates the mode, persists it, and applies it to the document', () => {
    const store = useThemeStore()
    store.setMode('dark')

    expect(store.mode).toBe('dark')
    expect(localStorage.getItem('stocky-theme')).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('ignores an invalid mode', () => {
    const store = useThemeStore()
    store.setMode('light')
    store.setMode('neon')

    expect(store.mode).toBe('light')
  })
})
