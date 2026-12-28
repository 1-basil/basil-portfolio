import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { defineConfig, normalizePath, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { render } from './src/render.ts'
import { parsePost, renderIndex, renderPost, sortPosts } from './src/blog.ts'
import { site } from './src/content.ts'

const root = import.meta.dirname
const postsDir = resolve(root, 'posts')

/** Writes the copy into index.html at build time, so the page reads fine without JavaScript. */
const prerender = (blogHref: string): Plugin => ({
  name: 'prerender',
  transformIndexHtml: {
    order: 'pre',
    handler(html, { path }) {
      if (path !== '/index.html') return html
      const social = [
        `<meta property="og:title" content="${site.title}">`,
        `<meta property="og:description" content="${site.description}">`,
        `<meta property="og:type" content="website">`,
        site.url &&
          `<link rel="canonical" href="${site.url}/"><meta property="og:url" content="${site.url}/"><meta property="og:image" content="${site.url}/og.jpg"><meta name="twitter:card" content="summary_large_image">`,
      ].filter(Boolean)
      return html
        .replace('%TITLE%', () => site.title)
        .replace('%DESCRIPTION%', () => site.description)
        .replace('%SOCIAL%', () => social.join('\n'))
        .replace('<!--app-->', () => render(blogHref))
    },
  },
})

/** Every blog page by its place in the finished site. Files starting with _ are skipped. */
const blogPages = (drafts: boolean) => {
  const files = existsSync(postsDir) ? readdirSync(postsDir).filter((f) => /^[^_.].*\.md$/i.test(f)) : []
  const posts = sortPosts(files.map((f) => parsePost(f, readFileSync(resolve(postsDir, f), 'utf8')))).filter((p) => drafts || !p.draft)
  for (const p of posts)
    for (const [, src] of p.html.matchAll(/<img src="(\/[^"]+)"/g))
      if (!existsSync(resolve(root, 'public', decodeURI(src.slice(1))))) throw new Error(`The post "${p.title}" shows public${src}, which isn't there.`)
  const icon = /<link rel="icon".*>/.exec(readFileSync(resolve(root, 'index.html'), 'utf8'))?.[0] ?? ''
  const pages = [['blog/index.html', renderIndex(posts)], ...posts.map((p) => [`blog/${p.slug}/index.html`, renderPost(p)])]
  return new Map(pages.map(([path, html]) => [path, html.replace('<!--icon-->', () => icon)]))
}

/** Makes /blog/ and one page per file in /posts. There are no HTML files on disk for these. */
const blog = (): Plugin => {
  let built = new Map<string, string>()
  return {
    name: 'blog',
    config(_, { command }) {
      if (command !== 'build') return
      built = new Map([...blogPages(false)].map(([path, html]) => [normalizePath(resolve(root, path)), html]))
      return { build: { rolldownOptions: { input: [resolve(root, 'index.html'), ...built.keys()] } } }
    },
    resolveId: (id) => (built.has(normalizePath(id)) ? normalizePath(id) : undefined),
    load: (id) => built.get(normalizePath(id)),
    configureServer(server) {
      server.watcher.on('all', (_, file) => {
        if (file.startsWith(postsDir + sep)) server.ws.send({ type: 'full-reload' })
      })
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? '').split('?')[0]
        if (!/^\/blog(\/[a-z0-9-]+)?\/?$/.test(path)) return next()
        try {
          const file = `${path.slice(1).replace(/\/$/, '')}/index.html`
          const html = blogPages(true).get(file)
          if (!html) return next()
          res.setHeader('Content-Type', 'text/html')
          res.end(await server.transformIndexHtml(`/${file}`, html))
        } catch (e) {
          next(e)
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  base: './',
  // The single-file version has no blog of its own, so its link goes to the live one.
  plugins: mode === 'single' ? [prerender(`${site.url}/blog/`), viteSingleFile()] : [prerender('./blog/'), blog()],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', chunkSizeWarningLimit: 900 },
}))
