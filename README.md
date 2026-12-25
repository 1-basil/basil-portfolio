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
| The shape for a project | `src/formations.ts` |
| Colours, type, spacing | `src/style.css` |
| Lighting, camera, how blocks fly | `src/stage.ts` |

Empty contact fields in `src/content.ts` stay off the page. For a résumé, put `resume.pdf`
in `public/` and set `resume: './resume.pdf'`.

Once the site has an address, set `site.url` so shared links show the preview image (`public/og.jpg`).

## Put it online

**AWS Amplify:** push this folder to GitHub, create an app in the Amplify console, and pick the
repository and the `main` branch. `amplify.yml` holds the build settings. Every push redeploys.

**Any other static host** (Cloudflare Pages, GitHub Pages, Netlify): build command
`npm run build`, output folder `dist`.

**basil.is-a.dev:** put the site online first, then open a pull request on
[is-a-dev/register](https://github.com/is-a-dev/register) following
[their docs](https://docs.is-a.dev). They ask people not to use AI to write the request.

## Accessibility

All text is in the HTML, so it works without JavaScript or WebGL. With "reduce motion" switched
on, shapes change without flying and smooth scrolling is off.
