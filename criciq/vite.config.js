import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
  root: 'client',
  plugins: [react(), tailwind()],
  css: { postcss: { plugins: [] } },
  build: { outDir: '../dist', emptyOutDir: true },
  server: {
    host: '0.0.0.0',
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:' + (process.env.PORT || 4300),
      '/socket.io': {
        target: 'http://127.0.0.1:' + (process.env.PORT || 4300),
        ws: true,
      },
    },
  },
})
