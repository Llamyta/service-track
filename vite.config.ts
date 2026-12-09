import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // jsdom provides the DOM for component tests and localStorage for storage tests.
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
  },
})
