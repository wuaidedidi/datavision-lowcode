import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import path from 'path'

export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      resolvers: [ElementPlusResolver()]
    }),
    Components({
      resolvers: [ElementPlusResolver()]
    }),
    // CORS 代理插件：拦截 /api-proxy/ 请求并转发到目标 URL
    {
      name: 'cors-proxy',
      configureServer(server) {
        server.middlewares.use('/api-proxy', async (req, res) => {
          try {
            const targetUrl = decodeURIComponent(req.url.slice(1)) // 去掉开头的 /
            if (!targetUrl || !targetUrl.startsWith('http')) {
              res.writeHead(400, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: '无效的目标 URL' }))
              return
            }
            const response = await fetch(targetUrl, {
              method: req.method,
              headers: {
                'Accept': 'application/json',
                'User-Agent': 'DataVision/1.0'
              }
            })
            const data = await response.text()
            res.writeHead(response.status, {
              'Content-Type': response.headers.get('content-type') || 'application/json',
              'Access-Control-Allow-Origin': '*'
            })
            res.end(data)
          } catch (e) {
            res.writeHead(500, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: e.message }))
          }
        })
      }
    }
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    port: 3000,
    host: true
  }
})
