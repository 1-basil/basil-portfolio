import { marked } from 'marked'
import { site } from './content.ts'

/** Turns the Markdown files in /posts into blog pages. Runs at build time only. */
export type Post = { slug: string; title: string; date: string; summary: string; draft: boolean; html: string }

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const slugOf = (file: string) =>
  file.replace(/\.md$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Reads one post. Mistakes stop the build with a plain message, so the live site stays as it was. */
export function parsePost(file: string, source: string): Post {
  const fail = (why: string): never => {
    throw new Error(`posts/${file}: ${why}`)
  }
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/.exec(text)
  if (!match) return fail('start the file with the title and date between two --- lines (see posts/_template.md)')

  const meta: Record<string, string> = {}
  for (const row of match[1].split('\n')) {
    const at = row.indexOf(':')
    if (at > 0) meta[row.slice(0, at).trim().toLowerCase()] = row.slice(at + 1).trim().replace(/^(["'])(.*)\1$/, '$2')
  }
  const slug = slugOf(file)
  if (!slug) fail('the file name needs some letters or numbers, because it becomes the address')
  if (!meta.title) fail('add a title')
  const day = new Date(`${meta.date}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date ?? '') || isNaN(+day) || day.toISOString().slice(0, 10) !== meta.date)
    fail('add a real date written as year-month-day, like 2027-01-15')

  return {
    slug,
    title: meta.title,
    date: meta.date,
    summary: meta.summary ?? '',
    draft: meta.draft?.toLowerCase() === 'true',
    html: marked.parse(match[2], { async: false }),
  }
}

/** Newest first. Two files that would share an address stop the build. */
export function sortPosts(posts: Post[]): Post[] {
  const seen = new Set<string>()
  for (const p of posts) {
    if (seen.has(p.slug)) throw new Error(`posts: two files make the same address, /blog/${p.slug}/. Rename one.`)
    seen.add(p.slug)
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
}

const when = (p: Post) =>
  `<p class="when"><time datetime="${p.date}">${new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</time>${p.draft ? ' (draft, only visible to you)' : ''}</p>`

type Page = { path: string; title: string; description: string; type: string; head: string; body: string }

/** `up` leads back to the top of the site, and still works if the address is opened without its last slash. */
const page = (p: Page, up: string) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(p.title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(p.description)}">
<meta name="theme-color" content="#0f3d2c">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:type" content="${p.type}">
${site.url ? `<link rel="canonical" href="${site.url}/${p.path}"><meta property="og:url" content="${site.url}/${p.path}"><meta property="og:image" content="${site.url}/og.jpg"><meta name="twitter:card" content="summary_large_image">` : ''}
<!--icon-->
<link rel="stylesheet" href="/src/blog.css">
</head>
<body class="blog">
<a class="skip" href="#main">Skip to content</a>
<header class="band deep">
  <div class="nav on-dark">
    <a href="${up}">${esc(site.name)}</a>
    <nav aria-label="Main">
      <a href="${up}#sian">Work</a>
      <a href="${up}#about">About</a>
      <a href="${up}blog/">Blog</a>
      <a href="${up}#contact">Contact</a>
    </nav>
  </div>
  <div class="head">${p.head}</div>
</header>
<main id="main">${p.body}</main>
</body>
</html>`

export const renderIndex = (posts: Post[]) =>
  page(
    {
      path: 'blog/',
      title: `Blog, ${site.name}`,
      description: `Blog posts by ${site.name}.`,
      type: 'website',
      head: '<h1>Blog</h1>',
      body: posts.length
        ? `<ul class="posts">${posts
            .map((p) => `<li>${when(p)}<h2><a href="../blog/${p.slug}/">${esc(p.title)}</a></h2>${p.summary ? `<p>${esc(p.summary)}</p>` : ''}</li>`)
            .join('')}</ul>`
        : '<p class="line">No posts yet.</p>',
    },
    '../',
  )

export const renderPost = (p: Post) =>
  page(
    {
      path: `blog/${p.slug}/`,
      title: `${p.title}, ${site.name}`,
      description: p.summary || p.title,
      type: 'article',
      head: `<h1 class="title">${esc(p.title)}</h1>${when(p)}`,
      body: `<article class="prose">${p.html}</article><a class="link" href="../../blog/">All posts</a>`,
    },
    '../../',
  )
