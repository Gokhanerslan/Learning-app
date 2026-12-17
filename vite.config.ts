import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** PC sürümü: simgeyi HTML'e göm, dosyadan açılınca işe yaramayan manifest bağlantısını kaldır */
function pcHtml(): Plugin {
  const icon = 'data:image/svg+xml;base64,' + readFileSync('public/favicon.svg').toString('base64')
  return {
    name: 'pc-html',
    transformIndexHtml: (html) =>
      html
        .replace(/<link rel="manifest"[^>]*>\s*/, '')
        .replace('href="./favicon.svg"', `href="${icon}"`),
  }
}

// base: './' → derlenen uygulama herhangi bir klasörden / GitHub Pages'ten açılabilir.
// "npm run build:pc" → tek bir HTML dosyası (çift tıklayınca tarayıcıda açılır).
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'pc' ? [viteSingleFile(), pcHtml()] : [])],
  build: mode === 'pc' ? { outDir: 'dist-pc', copyPublicDir: false } : {},
}))
