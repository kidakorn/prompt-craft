import path from 'path'
import net from 'node:net'
import { fileURLToPath } from 'url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const API_PORT = 3001

// Quick TCP check so we can skip proxying when the Express backend
// (`npm run server`) is not running. This keeps the console clean:
// instead of a Vite "http proxy error" the browser gets a 503 and the
// app falls back to localStorage history.
function apiServerReachable() {
  return new Promise((resolve) => {
    const socket = net.connect({ host: 'localhost', port: API_PORT })
    const done = (ok) => {
      socket.destroy()
      resolve(ok)
    }
    socket.once('connect', () => done(true))
    socket.once('error', () => done(false))
    socket.setTimeout(250, () => done(false))
  })
}

// https://vite.dev
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        bypass: async (req, res) => {
          if (await apiServerReachable()) return undefined
          res.statusCode = 503
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'API server is not running' }))
          return false
        },
      },
    },
  },
})
