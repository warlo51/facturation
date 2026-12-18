import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'sanity-local-origin',
      configureServer(server) {
        // Sanity autorise localhost et refuse l’origine 127.0.0.1.
        server.middlewares.use((req, res, next) => {
          const port = req.headers.host?.match(/^127\.0\.0\.1:(\d+)$/)?.[1]
          if (!port || req.method !== 'GET' || !req.headers.accept?.includes('text/html') || !req.url?.startsWith('/')) {
            return next()
          }
          res.writeHead(307, { Location: `http://localhost:${port}${req.url}` })
          res.end()
        })
      },
    },
  ],
})
