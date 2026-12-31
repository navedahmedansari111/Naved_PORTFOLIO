# AGENTS.md

Guide for AI coding assistants working in this repository. Keep changes minimal, preserve the existing visual design and user flow, and never read or commit `.env`.

## Project Overview

Personal portfolio website for **Naved Ahmed Ansari** (MERN Stack Developer, Ratlam, India).

- **Frontend:** React 19, Vite 8, Tailwind CSS 4 (plus custom CSS in `src/styles.css`)
- **Backend (Node / Docker):** Express 5 (`server/src/index.js`) serving `dist/`, `/api/health`, and `/api/contact`
- **Backend (Vercel):** Serverless Web Fetch handlers in `api/health.js` and `api/contact.js`
- **Database:** MongoDB (`contact_messages` collection via `server/src/contactStore.js`). No SMTP/email service is used.
- **Node requirement:** `>=20.19.0` (ES modules, `"type": "module"`)

## Repository Structure

```text
index.html                     HTML entry point (SEO meta, OG tags, llms.txt alternate links)
vite.config.js                 Vite config + portfolio-seo plugin (JSON-LD, robots.txt, sitemap.xml, llms.txt, llms-full.txt, <noscript> fallback)
src/
  main.jsx                     React root mount (`createRoot` into `#root`)
  App.jsx                      Single-page layout composing all sections + scroll reveal hook
  styles.css                   Global design tokens, layout, light/dark themes, animations
  data/
    portfolio.js               Single source of truth for profile, skills, experience, services, projects, education, languages, links
  hooks/
    useScrollReveal.js         IntersectionObserver reveal logic for `[data-reveal]` elements
  components/
    SiteHeader.jsx             Fixed header, nav links, light/dark theme toggle, mobile menu
    ProjectTicker.jsx          Decorative marquee (`aria-hidden="true"`)
    SectionHeading.jsx         Shared section label/title headings
    ProjectCard.jsx            Project card with CSS artwork variants (`shop`, `weather`, `hajri`)
    ContactForm.jsx            Client-side contact form posting JSON to `/api/contact` (with honeypot field `website` and `mailto:` fallback on error)
    Icons.jsx                  Inline SVG icons
  sections/
    HeroSection.jsx            Hero copy, CTA buttons, resume download, `/heropic.jpeg`
    AboutSection.jsx           Bio + skill toolkit board
    ServicesSection.jsx        Service cards
    ExperienceSection.jsx      Work history list
    ProjectsSection.jsx        Project grid
    EducationSection.jsx       Education list + languages
    ContactSection.jsx         Direct email/tel/LinkedIn/GitHub links, ContactForm, WhatsApp click-to-chat
    SiteFooter.jsx             Back-to-top link, wordmark, copyright
api/
  health.js                    Vercel `GET /api/health` -> `{ ok: true }`
  contact.js                   Vercel `POST /api/contact` (validation, honeypot, rate limit, MongoDB save)
server/src/
  index.js                     Express production server (Helmet CSP, rate limit, static `dist/`, SPA fallback)
  contactStore.js              Shared MongoDB client/helper (`saveContactMessage`, `isContactStorageEnabled`)
public/
  favicon.svg                  Site icon
  heropic.jpeg                 Hero illustration
  og-image.png                 Open Graph preview image (1200x630)
  NavedIT.pdf                  Downloadable resume
test/
  project.test.js              Node built-in test runner (`node --test`) verifying SSR markup, Express server, Vercel handlers, and AI readability assets
HOSTING.md                     Deployment instructions (Vercel, Node.js host, Docker)
.env.example                   Required/optional environment variable names
```

## Single Source of Truth & Data Flow

1. **Content edits** belong in `src/data/portfolio.js`.
2. Both the React UI and the Vite `portfolio-seo` plugin (`vite.config.js`) read directly from `src/data/portfolio.js`:
   - UI renders sections inside `<div id="root"></div>` in the browser.
   - Vite generates `dist/llms.txt`, `dist/llms-full.txt`, `dist/robots.txt`, optional `dist/sitemap.xml`, `<noscript>` semantic HTML, and optional `application/ld+json` structured data (when `VITE_SITE_URL` or Vercel's production URL env var is set).
3. **Contact form flow:**
   - `ContactForm.jsx` sends `POST /api/contact` with `{ name, email, message, website }`.
   - `website` is a hidden honeypot field; non-empty values return `202 { ok: true }` without saving.
   - Valid requests are rate-limited (5 requests / 15 min per IP) and stored in MongoDB `contact_messages`.
   - If MongoDB is unconfigured or unavailable, the API returns `503` and the form shows a `mailto:` fallback link.
   - WhatsApp remains a direct click-to-chat link (`https://wa.me/...`).

## AI Readability & SEO Outputs

Generated automatically by `vite.config.js` (`portfolio-seo` plugin) without altering UI or runtime flow:

- `/llms.txt` — Concise LLM-friendly overview and navigation links (llmstxt.org format).
- `/llms-full.txt` — Complete Markdown representation of `src/data/portfolio.js`.
- `/robots.txt` — Explicitly allows standard and AI crawlers (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`), disallows `/api/`, and links `/sitemap.xml` when `siteUrl` is set.
- `/sitemap.xml` — Generated when `VITE_SITE_URL` (or `VERCEL_PROJECT_PRODUCTION_URL`) is set.
- `<noscript>` fallback — Semantic HTML version of the portfolio for non-JS readers; ignored visually when JS runs.
- `application/ld+json` — Schema.org `@graph` (`Person`, `WebSite`, `ProfilePage`, `ItemList` of projects, and `OfferCatalog` of services) when `siteUrl` is set.

## Guardrails (Do Not Break)

- Keep `<div id="root"></div>` empty in built `index.html`; React mounts with `createRoot`, and `test/project.test.js` asserts this.
- Keep Helmet CSP compatibility in mind: do not add inline executable `<script>` tags or inline `style` attributes in generated HTML (`<noscript>` uses plain semantic HTML; JSON-LD is non-executable data).
- Preserve `data-reveal` attributes and `useScrollReveal` reduced-motion behavior.
- Preserve `data-theme` (`light` / `dark`) persistence via `localStorage` key `portfolio-theme`.
- Keep all credentials server-side (`MONGODB_URI`, `MONGODB_DB_NAME`); never prefix secrets with `VITE_`.
- When updating contact logic or validation, update both `server/src/index.js` and `api/contact.js` to keep Node/Docker and Vercel behavior consistent.

## Commands

```sh
npm run dev         # Start Vite dev server + Express API concurrently
npm run dev:mobile  # Same, exposing Vite on 0.0.0.0:5174 for LAN testing
npm run build       # Build production bundle into dist/ (runs portfolio-seo plugin)
npm start           # Run production Express server serving dist/
npm test            # Runs pretest (npm run build) then node --test
```

## Environment Variables

See `.env.example` for names. Never print or commit `.env`.

- `VITE_SITE_URL` — Root site URL (e.g. `https://example.com`) for canonical URL, OG image URL, JSON-LD, and `sitemap.xml`.
- `MONGODB_URI`, `MONGODB_DB_NAME` — Server-side MongoDB connection for contact form submissions.
- `NODE_ENV`, `PORT`, `HOST`, `TRUST_PROXY` — Node server runtime settings.
