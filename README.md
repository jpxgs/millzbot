# Millzbot

**Portfolio and study archive.** Selected work, research, and experiments across software, design, communities, and media.

[Live portfolio](https://millzbot.vercel.app/about/) · [GitHub](https://github.com/jpxgs) · [GitHub Pages mirror](https://jpxgs.github.io/millzbot/)

## The work

A collection of practical projects and ongoing studies, presented alongside notes on psychology, philosophy, creativity, and personal development.

## Implementation

- A single HTML source with dependency-free CSS and JavaScript; a Node build writes the public routes to `dist/`.
- Static titles, descriptions, canonical URLs and initial content on every route, plus client-side navigation that keeps the video player available.
- Editorial typography, warm neutral surfaces, and restrained signal-red accents.
- Open Graph metadata, sitemap, robots directives, and a custom 404 page.
- Static hosting with no runtime framework or new external service.

## Run locally

```bash
node scripts/build.mjs
node scripts/verify.mjs
python3 -m http.server 8000 --directory dist
```

Open [localhost:8000](http://localhost:8000).

Built by [Millz](https://github.com/jpxgs) · [Ripple Marketing](https://ripplemill.com)

## Vercel preview and release

From the linked Millzbot project checkout:

```bash
node scripts/build.mjs && node scripts/verify.mjs
node scripts/package-vercel.mjs
vercel deploy --prebuilt
```

Test the protected preview’s canonical routes before promoting a production build. Each page is served from its own static file; a project-level rewrite of deep URLs to the homepage will override that behavior and should stay disabled for this build.
