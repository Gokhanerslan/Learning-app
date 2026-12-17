import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: './' → derlenen uygulama herhangi bir klasörden / GitHub Pages'ten açılabilir
export default defineConfig({
  base: './',
  plugins: [react()],
})
