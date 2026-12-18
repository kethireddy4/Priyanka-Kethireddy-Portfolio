# Priyanka Kethireddy — 3D Data Engineer Portfolio

React 19 · Vite · TypeScript · Tailwind CSS 4 · Three.js (React Three Fiber, Drei, postprocessing) · GSAP · Framer Motion · Lenis · Zustand.
The persistent 3D world (OASIS, VEDA and data-flow scenes) renders behind the page content.

## Run
```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview
```

## Edit content
All copy lives in `src/data/content.ts` (profile, skills, OASIS stages, VEDA stages and services, education, certifications). Most copy lives there; the Experience paragraph is in `src/components/Story.tsx`.

## Resume
Put your PDF in `src/assets/resume/` (any `*.pdf` name) and rebuild; the **Download Resume** buttons pick it up and download it as `Priyanka-Kethireddy-Resume.pdf`. Until then the button shows a "not added yet" notice.

## Contact
Email, LinkedIn and (optionally) phone are links. The email card has three actions: **Send an email** (a plain `mailto:` link), **Copy email address** (with a visible confirmation) and **Open in Gmail** (for visitors without a mail app). The address is set in `src/data/content.ts`. To show a phone number set `VITE_CONTACT_PHONE` in `.env` (see `.env.example`). There is no contact form backend.

## WebGL
The 3D world needs **WebGL 2** (Three.js r163+). Support is detected before the first render; browsers without it, or where the 3D scene fails to start, get the 2D living background and the full content instead of a blank page.

## Deploy (Cloudflare Pages)
Requires Node `^20.19 || >=22.12` (see `.nvmrc` / `engines`). Build command `npm run build`, output directory `dist`. `wrangler.jsonc` and `public/_headers` are included; CLI deploy: `npx wrangler pages deploy dist`. This is a single-page site with no client-side routes, so no rewrite rules are needed.

## What is custom here
- `src/bg/LivingBackground.tsx` — GLSL domain-warped aurora that follows the cursor and shifts hue with scroll, plus a drifting node mesh carrying data packets.
- `src/hero/HeroSection.tsx` — banner with animated holographic panels and the PK data core.
- `src/components/Nav.tsx` — permanent top menu with scroll-progress bar; full-screen mobile menu.
- `src/bg/Cursor.tsx` — glow cursor (disabled on touch and for reduced motion).
- `src/components/Skills.tsx` — searchable technology explorer with tilt tiles; lists every technology.
