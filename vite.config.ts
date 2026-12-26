import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { render } from './src/render.ts'
import { site } from './src/content.ts'

/** Writes the copy into index.html at build time, so the page reads fine without JavaScript. */
const prerender = (): Plugin => ({
  name: 'prerender',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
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
        .replace('<!--app-->', () => render())
    },
  },
})

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [prerender(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', chunkSizeWarningLimit: 900 },
}))
