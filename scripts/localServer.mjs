import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
export async function localServer() {
  const server = await createServer({
    configFile: false,
    root: fileURLToPath(new URL('../', import.meta.url)),
    publicDir: fileURLToPath(new URL('../public/litoral/', import.meta.url)),
    base: './',
    plugins: [react()],
    server: { port: 0, strictPort: false, host: '127.0.0.1' },
    logLevel: 'error',
  })
  await server.listen()
  return server
}
