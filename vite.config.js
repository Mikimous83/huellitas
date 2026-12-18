import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo, /api y /uploads se reenvían a la API de Python (carpeta api/).
    // Así la web y la API comparten dirección y no hay problemas de CORS.
    // ws: true → también reenvía el WebSocket de tiempo real (/api/ws).
    proxy: {
      '/api': { target: 'http://127.0.0.1:8000', ws: true },
      '/uploads': 'http://127.0.0.1:8000',
    },
  },
  // Pruebas con Vitest (npm test)
  test: {
    environment: 'jsdom',
    setupFiles: './src/pruebas/preparar.js',
    css: false,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/pruebas/**', 'src/main.jsx', 'src/data/**'],
    },
  },
})
