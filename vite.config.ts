
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/daily-task-calendar/',
  devtools: {
    apply: 'serve',
  },
  plugins: [react()],
})
