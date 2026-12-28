# Basil S, portfolio

A static site where 256 3D blocks rebuild themselves as each project while you scroll.
Vite, TypeScript, Three.js and Lenis. Fonts are bundled, so nothing loads from other sites.

## Run it

```bash
npm install
npm run dev      # local site with live reload
npm run build    # finished site in dist/
```

Needs Node 22 or newer.

## Change things

| To change | Edit |
|---|---|
| Any wording, links, email, LinkedIn, résumé | `src/content.ts` |
| ID card role, team and photo | `site` in `src/content.ts` |
| Blog posts | `posts/`, one Markdown file each |
| The shape for a project | `src/formations.ts` |
| Colours, type, spacing | `src/style.css` |
| Lighting, camera, how blocks fly | `src/stage.ts` |

Empty contact fields in `src/content.ts` stay off the page. For a résumé, put `resume.pdf`
in `public/` and set `resume: './resume.pdf'`.

`site.url` holds the live address, which link previews use to find `public/og.jpg`.

## Write a blog post

1. Copy `posts/_template.md` and rename the copy. `my-first-post.md` becomes `/blog/my-first-post/`.
2. Fill in the title, date and summary at the top, and write the post below them in Markdown.
3. Commit and push to `main`. The site rebuilds with the post in the list, newest first.

Pictures go in `public/blog/`. Add `draft: true` under the date to keep a post off the site;
`npm run dev` still shows it to you. (This repo is public, so a pushed draft can be read on GitHub.) If a post has a mistake, like a missing title or picture,
the build stops, says which post is wrong, and the live site stays as it was.

## Hosting

Live at [basil-portfolio.amplify.app](https://basil-portfolio.amplify.app) on AWS Amplify, with the
build settings in `amplify.jsonc`. Every push to `main` updates the live site. Pushes to other
branches update the preview site.

## Accessibility

All text is in the HTML, so it works without JavaScript or WebGL. With "reduce motion" switched
on, shapes change without flying and smooth scrolling is off.
