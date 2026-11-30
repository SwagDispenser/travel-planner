import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/travel-planner/' : '/',
  plugins: [react()],
  optimizeDeps: {
    include: ['zustand', 'zustand/vanilla', 'zustand/middleware'],
  },
}))
