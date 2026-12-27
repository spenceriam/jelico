import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// Renderer-only server for interactive HTML/React mockups. No Electron native runtime required.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      fs: path.resolve(__dirname, './src/lib/stubs/fs.ts'),
      path: path.resolve(__dirname, './src/lib/stubs/path.ts'),
    },
  },
})
