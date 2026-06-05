import { ref, watch, onMounted } from 'vue'

export type ThemeMode = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'ls-theme'

const themeMode = ref<ThemeMode>('system')
const resolvedTheme = ref<'light' | 'dark'>('light')

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') return getSystemTheme()
  return mode
}

function applyTheme(theme: 'light' | 'dark') {
  const root = document.documentElement
  // Add transition class for smooth theme change
  root.classList.add('theme-transition')
  root.setAttribute('data-theme', theme)
  resolvedTheme.value = theme

  // Remove transition class after animation
  setTimeout(() => {
    root.classList.remove('theme-transition')
  }, 300)
}

export function useTheme() {
  onMounted(() => {
    // Load saved theme
    const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null
    if (saved && ['light', 'dark', 'system'].includes(saved)) {
      themeMode.value = saved
    }

    // Apply theme
    const resolved = resolveTheme(themeMode.value)
    applyTheme(resolved)

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => {
      if (themeMode.value === 'system') {
        applyTheme(getSystemTheme())
      }
    }
    mediaQuery.addEventListener('change', handler)
  })

  watch(themeMode, (newMode) => {
    localStorage.setItem(STORAGE_KEY, newMode)
    applyTheme(resolveTheme(newMode))
  })

  function setTheme(mode: ThemeMode) {
    themeMode.value = mode
  }

  function toggleTheme() {
    // Cycle: light -> dark -> system -> light
    const order: ThemeMode[] = ['light', 'dark', 'system']
    const currentIndex = order.indexOf(themeMode.value)
    const nextIndex = (currentIndex + 1) % order.length
    themeMode.value = order[nextIndex]
  }

  const isDark = ref(false)
  watch(resolvedTheme, (v) => {
    isDark.value = v === 'dark'
  }, { immediate: true })

  return {
    themeMode,
    resolvedTheme,
    isDark,
    setTheme,
    toggleTheme,
  }
}
