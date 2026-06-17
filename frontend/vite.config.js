import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173,

    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000', // FastAPI backend
        changeOrigin: true,
        secure: false,

        rewrite: (path) => path.replace(/^\/api/, ''),

        // Optional: helps debugging
        configure: (proxy) => {
          proxy.on('error', (err) => {
            console.log('Proxy error:', err)
          })
          proxy.on('proxyReq', (proxyReq, req) => {
            console.log('Sending Request to Backend:', req.method, req.url)
          })
          proxy.on('proxyRes', (proxyRes, req) => {
            console.log('Received Response from Backend:', proxyRes.statusCode, req.url)
          })
        }
      }
    }
  }
})