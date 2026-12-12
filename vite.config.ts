import { ptBR } from './src/i18n/pt-BR'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'localize-html',
      transformIndexHtml(html) {
        return html
          .replace('__APP_TITLE__', ptBR['app.title'])
          .replace('__APP_NAME__', ptBR['app.name'])
          .replace('__APP_DESCRIPTION__', ptBR['app.description'])
      },
    },
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icon-192.png', 'icon-512.png'],
      manifest: {
        name: ptBR['app.title'],
        short_name: ptBR['app.name'],
        description: ptBR['app.description'],
        start_url: '/',
        scope: '/',
        display: 'standalone',
        lang: 'pt-BR',
        background_color: '#f2efe9',
        theme_color: '#f2efe9',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webmanifest}'],
      },
      devOptions: { enabled: true },
    }),
  ],
  server: { host: '0.0.0.0', port: 43123, strictPort: true },
  preview: { host: '0.0.0.0', port: 43123, strictPort: true },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: false,
  },
})
