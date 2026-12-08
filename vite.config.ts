import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Plain SPA, no server. `npm run build` produces a static `dist/` that any static host can serve.
// One entry page per language (/, /zh/, /ja/ …, written by tools/pages.mjs); they all load the same app.
const LOCALES = ['en', 'zh', 'zh-hant', 'ja', 'ko', 'es', 'fr', 'de', 'pt']

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2022',
    sourcemap: true,
    rollupOptions: { input: Object.fromEntries(LOCALES.map(code => [code, code === 'en' ? 'index.html' : `${code}/index.html`])) },
  },
})
