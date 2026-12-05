import { defineConfig } from 'vitest/config'

// Separate from vite.config.ts, whose root is one of the UI folders.
export default defineConfig({ test: { include: ['test/**/*.test.ts'] } })
