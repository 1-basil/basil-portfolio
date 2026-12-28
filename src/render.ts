import { about, checks, company, contact, layers, more, offline, outro, projects, site, type Project } from './content.ts'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const link = (href: string, label: string, cls = 'link') =>
  `<a class="${cls}" href="${esc(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}</a>`

/** The live demo button, if there is one, beside the source link. */
const actions = (name: string, live?: string, source?: { label: string; href: string }) =>
  `<div class="links">${live ? `<a class="button" href="${esc(live)}" target="_blank" rel="noopener" aria-label="${esc(name)} live demo">Live demo</a>` : ''}${source ? link(source.href, source.label) : ''}</div>`

/** Text in a dashed box that copies itself when clicked. */
const copyBox = (text: string, what: string) =>
  `<div class="copy" data-copy="${esc(text)}"><code>${esc(text)}</code><button type="button" aria-label="Copy ${esc(what)}">Copy</button></div>`

const stack = (items: string[]) =>
  `<ul class="stack" aria-label="Built with">${items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`

const parts = (items: { group: string; items: string }[]) =>
  `<dl class="tools">${items.map((t) => `<div><dt>${esc(t.group)}</dt><dd>${esc(t.items)}</dd></div>`).join('')}</dl>`

/** Stand-in for the photo: a B in blocks, one of them red. */
const monogram = () => {
  const rows = ['11110', '10001', '10001', '11110', '10001', '10001', '11110']
  const cells = rows.flatMap((r, y) =>
    [...r].map((c, x) => (c === '1' ? `<rect x="${x * 10 + 0.6}" y="${y * 10 + 0.6}" width="8.8" height="8.8" rx="1"${x === 4 && y === 5 ? ' fill="#f2492a"' : ''}/>` : '')),
  )
  return `<svg viewBox="-15 -5 80 80" fill="#0f3d2c" aria-hidden="true">${cells.join('')}</svg>`
}

const badge = () => `
<aside class="badge" id="badge" aria-label="ID card">
  <div class="strap"></div>
  <div class="card">
    <div class="photo">${site.photo ? `<img src="${esc(site.photo)}" alt="${esc(site.name)}" draggable="false">` : monogram()}</div>
    <p class="who">${esc(site.name)}</p>
    <p class="job">${esc(site.role)}</p>
    ${site.team ? `<p class="team">${esc(site.team)}</p>` : ''}
  </div>
</aside>`

type Place = { scene: number; ground: string; side: 'left' | 'right' | 'wide' | 'end' }

const section = (id: string, p: Place, inner: string) => `
<section id="${id}" class="scene ${p.ground}" data-scene="${p.scene}">
  <div class="pin"><div class="panel ${p.side}">${inner}</div></div>
</section>`

const project = (p: Project, place: Place) =>
  section(
    p.id,
    place,
    `<h2>${esc(p.name)}</h2>
    <p class="line">${esc(p.line)}</p>
    ${p.body.map((b) => `<p>${esc(b)}</p>`).join('')}
    ${p.parts ? parts(p.parts) : ''}
    ${p.role ? `<p class="role">${esc(p.role)}</p>` : ''}
    ${stack(p.stack)}
    ${actions(p.name, p.live, p.link)}`,
  )

export function render(blogHref: string): string {
  const contacts = [
    link(contact.github, 'GitHub'),
    contact.linkedin && link(contact.linkedin, 'LinkedIn'),
    contact.x && link(contact.x, 'X'),
    contact.instagram && link(contact.instagram, 'Instagram'),
    contact.resume && link(contact.resume, 'Résumé'),
  ].filter(Boolean)

  return `
<a class="skip" href="#sian">Skip to projects</a>
<header class="nav" id="nav">
  <a href="#top">${esc(site.name)}</a>
  <nav aria-label="Main">
    <a href="#sian">Work</a>
    <a href="#about">About</a>
    <a href="${esc(blogHref)}">Blog</a>
    <a href="#contact">Contact</a>
  </nav>
</header>
<canvas id="stage" aria-hidden="true"></canvas>
<div id="labels" aria-hidden="true"></div>
<main>
<section id="top" class="scene hero deep" data-scene="0">
  <div class="pin behind"><h1>${esc(site.name)}</h1></div>
  <div class="pin">
    ${badge()}
    <div class="hero-copy">
      <p class="intro">${esc(site.intro)}</p>
    </div>
  </div>
</section>
${section(
  company.id,
  { scene: 1, ground: 'pale', side: 'left' },
  `<h2>${esc(company.name)}</h2><p class="line">${esc(company.line)}</p><p>${esc(company.body)}</p>${link(company.link.href, company.link.label)}`,
)}
${project(projects.bfs, { scene: 2, ground: 'leaf', side: 'right' })}
${project(projects.arsenal, { scene: 3, ground: 'deep', side: 'left' })}
${project(projects.arify, { scene: 4, ground: 'lilac', side: 'right' })}
${section(
  checks.id,
  { scene: 5, ground: 'leaf', side: 'left' },
  `<article><h2>${esc(checks.first.name)}</h2><p>${esc(checks.first.body)}</p>${link(checks.first.link.href, checks.first.link.label)}</article>
  <article><h2>${esc(checks.then.name)}</h2><p class="line">${esc(checks.then.line)}</p><p>${esc(checks.then.body)}</p><p class="role">${esc(checks.then.role)}</p>${stack(checks.stack)}${actions(checks.then.name, checks.then.live, checks.then.link)}<p class="with">${esc(checks.then.liveNote)}</p></article>`,
)}
${section(
  offline.id,
  { scene: 6, ground: 'deep', side: 'right' },
  `<h2>${esc(offline.name)}</h2>${offline.items
    .map(
      (i) => `<article><h3>${esc(i.name)}</h3><p>${esc(i.body)}</p>${stack(i.stack)}<div class="links">${i.links.map((l) => link(l.href, l.label)).join('')}</div></article>`,
    )
    .join('')}`,
)}
${section(
  more.id,
  { scene: 7, ground: 'pale', side: 'wide' },
  `<h2>${esc(more.name)}</h2><ul class="grid">${more.items
    .map((i) => `<li><h3>${esc(i.name)}</h3><p>${esc(i.body)}</p>${i.command ? copyBox(i.command, 'install command') : ''}${link(i.href, i.label)}</li>`)
    .join('')}</ul>`,
)}
${section(
  layers.id,
  { scene: 8, ground: 'lilac', side: 'right' },
  `<h2>${esc(layers.name)}</h2><p class="line">${esc(layers.line)}</p>
  <div class="tabs">${layers.items.map((t, i) => `<button type="button" data-step="${i}">${esc(t.layer)}</button>`).join('')}</div>
  <div class="cases">${layers.items
    .map(
      (t) => `<article class="case"><h3>${esc(t.problem)}</h3><p>${esc(t.fix)}</p>
      <div class="diff"><del>${esc(t.before)}</del><ins>${esc(t.after)}</ins></div>
      ${link(t.link.href, t.link.label)}<p class="with">${esc(t.layer)} tools I use: ${esc(t.tools)}</p></article>`,
    )
    .join('')}</div>`,
)}
${section(
  about.id,
  { scene: 9, ground: 'leaf', side: 'left' },
  `<h2>${esc(about.name)}</h2><p class="line">${esc(about.body)}</p>
  <ol class="years">${about.years.map((y) => `<li><b>${y.year}</b><span>${esc(y.text)}</span></li>`).join('')}</ol>`,
)}
${section(
  outro.id,
  { scene: 10, ground: 'deep', side: 'end' },
  `<h2>${esc(outro.name)}</h2><p class="line">${esc(outro.body)}</p>${contact.email ? copyBox(contact.email, 'email address') : ''}<div class="contacts">${contacts.join('')}</div>`,
)}
</main>`
}
