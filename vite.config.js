
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',

      manifest: {
        name: 'DISCIPLINE 2.0',
        short_name: 'DISCIPLINE',
        description: 'Build discipline. Track progress. Become better.',
        theme_color: '#090b09',
        background_color: '#090b09',
        display: 'standalone',
        start_url: '/',
        icons: [
  {
    src: '/icon.svg',
    sizes: 'any',
    type: 'image/svg+xml',
    purpose: 'any',
  },
],
      },

      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      },
    }),
  ],
})
