import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import viteTailwind from '@tailwindcss/vite'

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    viteTailwind()
  ],
  resolve: {
    alias: {
      '@': '/src'
    }
  }
})