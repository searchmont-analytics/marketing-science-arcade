import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    // Windows ZIP writers may hold an exclusive lock while creating releases.
    watch: { ignored: ['**/release/**', '**/.qa/**', '**/test-results/**', '**/playwright-report/**'] },
  },
  test: { include: ['tests/**/*.test.ts'] },
})
