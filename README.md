# JP Alzate — Personal Portfolio

Single-page developer portfolio built with Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Lucide, and react-icons.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev     # dev server
npm run lint    # ESLint
npm run build   # production build
npm run start   # serve the production build
```

## Environment

Set `NEXT_PUBLIC_SITE_URL` to the production origin (for example
`https://your-domain.com`) so canonical URLs, Open Graph metadata, and
`sitemap.xml` resolve correctly. Defaults to `http://localhost:3000` when unset.

## Structure

- `app/layout.tsx` — metadata, fonts, intro overlay, skip link
- `app/page.tsx` — section composition
- `app/globals.css` — theme tokens, Tailwind layers, animations
- `components/` — Hero, About, Skills, Projects, Achievements, Contact, nav, reveal/tilt effects
- `data/` — site info, projects, skills, achievements
- `public/` — optimized WebP images, favicons, resume

## Routes

- `/` — the portfolio (sections: `#home`, `#about`, `#skills`, `#projects`, `#achievements`, `#contact`)
- 404 — `app/not-found.tsx`

## Assets

Source art is stored as WebP and sized for its rendered slot. `og.webp` drives
social previews. When adding images, keep the same convention (kebab-case,
WebP, roughly 2× the rendered size) and reference them through `next/image`.
