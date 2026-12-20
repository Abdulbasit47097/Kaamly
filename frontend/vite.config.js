import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// In Docker the API is reachable at http://backend:5000, locally at http://localhost:5000
const target = process.env.VITE_PROXY_TARGET || 'http://localhost:5000'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': target,
      '/uploads': target,
    },
  },
})
