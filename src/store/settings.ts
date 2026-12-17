import { createStore } from './storage'

export interface Settings {
  name: string
  theme: 'dark' | 'light'
}

export const settingsStore = createStore<Settings>('la.settings', {
  name: 'Öğrenci',
  theme: 'dark',
})

export function applyTheme(theme: Settings['theme']) {
  document.documentElement.dataset.theme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#1b1d2e' : '#f3f4fa')
}
