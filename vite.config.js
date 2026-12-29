import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { registerVisits } from './server/inquiries.js'
export default defineConfig({
  base: './',
  publicDir: 'public/litoral',
  plugins: [
    react(),
    { name: 'visitas', configureServer: registerVisits, configurePreviewServer: registerVisits },
  ],
  build: { target: 'es2022' },
  server: {
    host: 'localhost',
    fs: {
      strict: true,
      deny: ['**/.env*', '**/*.{crt,pem}', '**/.git/**', '**/var/**', '**/*.ndjson'],
    },
  },
})
