import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

const root = fileURLToPath(new URL('.', import.meta.url))
const localApi = 'http://127.0.0.1:8000/api'

function parseHttpUrl(input: string, label: string) {
  const url = new URL(input)
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error(label + ' debe ser una URL HTTP(S) sin credenciales, consulta ni fragmento.')
  }
  return url
}

function publicFiles(site: URL | undefined): Plugin {
  const sitemapUrl = site && new URL('/sitemap.xml', site).href
  const robots = 'User-agent: *\nAllow: /\n' + (sitemapUrl ? 'Sitemap: ' + sitemapUrl + '\n' : '')
  const sitemap = site && '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'
    + site.href + '</loc></url></urlset>\n'

  return {
    name: 'estrella-public-files',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
      if (sitemap) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
      for (const font of ['inter', 'plus-jakarta-sans']) {
        const license = new URL('./node_modules/@fontsource-variable/' + font + '/LICENSE', import.meta.url)
        this.emitFile({ type: 'asset', fileName: 'licenses/' + font + '.txt', source: readFileSync(license) })
      }
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url === '/robots.txt') {
          response.setHeader('Content-Type', 'text/plain; charset=utf-8')
          response.end(robots)
        } else if (request.url === '/sitemap.xml' && sitemap) {
          response.setHeader('Content-Type', 'application/xml; charset=utf-8')
          response.end(sitemap)
        } else {
          next()
        }
      })
    },
    transformIndexHtml() {
      const image = site ? new URL('/sonrisa.webp', site).href : '/sonrisa.webp'
      return [
        { tag: 'meta', attrs: { 'data-entry-meta': '', property: 'og:image', content: image } },
        ...(site ? [
          { tag: 'link', attrs: { 'data-entry-meta': '', rel: 'canonical', href: site.href } },
          { tag: 'meta', attrs: { 'data-entry-meta': '', property: 'og:url', content: site.href } },
        ] : []),
      ]
    },
  }
}

function browserPolicy(api: URL): Plugin {
  const csp = [
    "default-src 'none'", "script-src 'self'", "style-src 'self'", "style-src-attr 'unsafe-inline'",
    "img-src 'self' data:", "font-src 'self'", "connect-src 'self' " + api.origin,
    "base-uri 'none'", "form-action 'self'", "object-src 'none'",
  ].join('; ')
  return {
    name: 'estrella-browser-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre',
      handler() {
        return [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' }]
      },
    },
  }
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, root, 'VITE_')
  const api = parseHttpUrl(env.VITE_API_URL || localApi, 'VITE_API_URL')
  const site = env.VITE_PUBLIC_SITE_URL ? parseHttpUrl(env.VITE_PUBLIC_SITE_URL, 'VITE_PUBLIC_SITE_URL') : undefined
  if (site && (site.protocol !== 'https:' || site.pathname !== '/')) {
    throw new Error('VITE_PUBLIC_SITE_URL debe ser el origen HTTPS definitivo, sin ruta.')
  }
  if (command === 'build' && process.env.VERCEL === '1' && (!env.VITE_API_URL || api.protocol !== 'https:')) {
    throw new Error('Configura VITE_API_URL con la dirección HTTPS de la API para compilar en Vercel.')
  }
  return { plugins: [react(), publicFiles(site), browserPolicy(api)] }
})
