import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), 
  ],
   server: {
    proxy: {
      "/jazz": { 
        target: "http://localhost:3001", 
        ws: true // Required for the Jazz WebSocket
      },
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true, // Proxies /api/status to Express - Redirige /api/status vers Express
      },
    },
  },
})





