import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}']
      },
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: '智能記帳軟體',
        short_name: '記帳App',
        description: '支持語音輸入的智能記帳軟體',
        theme_color: '#1890ff',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  base: '/smart-expense-simple/',
  server: {
    host: true, // listen on all addresses so手機/其他裝置可訪問
    port: 5173,
    strictPort: true
    // 如遇到HMR無法連線，可改為指定本機IP：
    // hmr: { host: 'YOUR_PC_LAN_IP' }
  },
  build: {
    outDir: 'dist'
  }
})
