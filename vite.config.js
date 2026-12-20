import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdirSync, copyFileSync } from 'node:fs'
import { createRequire } from 'node:module'

export default defineConfig({
  base: './',
  server: {
    host: '127.0.0.1',
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/*.sqlite*'],
    },
  },
  plugins: [
    react(),
    {
      name: 'pypath',
      configResolved() {
        mkdirSync('public/pyodide', { recursive: true })
        for (const file of [
          'pyodide.js',
          'pyodide.asm.js',
          'pyodide.asm.wasm',
          'pyodide-lock.json',
          'python_stdlib.zip',
        ]) {
          copyFileSync('node_modules/pyodide/' + file, 'public/pyodide/' + file)
        }
      },
      configureServer(server) {
        const createBoard = createRequire(import.meta.url)(
          './server/scores.cjs',
        )
        server.middlewares.use('/api/scores', createBoard())
      },
    },
  ],
})
