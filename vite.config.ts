import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Two Custom UI resources, one build each: `vite build --mode macro` and
// `vite build --mode config`. Forge serves each folder of static/ as is.
// `vite dev` serves dev/, the macro body without Forge, for local checks.
export default defineConfig(({ command, mode }) => {
  if (command === 'serve') return { root: resolve(import.meta.dirname, 'dev'), plugins: [react()], server: { port: 5195 } }
  const entry = mode === 'config' ? 'config' : 'macro'
  return {
    root: resolve(import.meta.dirname, 'src/ui', entry),
    base: './',
    plugins: [react()],
    build: {
      outDir: resolve(import.meta.dirname, 'static', entry),
      emptyOutDir: true,
    },
  }
})
