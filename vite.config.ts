import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/nba-api': {
        target: 'https://cdn.nba.com',
        changeOrigin: true,
        // This removes '/nba-api' from the URL before sending to NBA
        rewrite: (path) => path.replace(/^\/nba-api/, '') 
      }
    }
  }
})
