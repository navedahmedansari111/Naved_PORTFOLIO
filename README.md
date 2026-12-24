# Naved Ahmed Ansari — Portfolio

[![Build](https://github.com/navedahmedansari111/Naved_PORTFOLIO/actions/workflows/build.yml/badge.svg?branch=main)](https://github.com/navedahmedansari111/Naved_PORTFOLIO/actions/workflows/build.yml)

A portfolio built with React, Vite, Tailwind CSS, Express, and MongoDB. Contact form submissions are stored in MongoDB when `MONGODB_URI` is configured. Visitors can also call directly or start a WhatsApp chat with a prefilled message.

The page is assembled from focused sections in `src/sections/`, with profile and project content in `src/data/portfolio.js`. Set `VITE_SITE_URL` to the deployed site's root URL before building to generate its canonical metadata, structured data, and sitemap. On Vercel, the build can use the project's production domain automatically when system environment variables are enabled.

## Run locally

Requirements: Node.js 20.19 or newer.

1. Install dependencies with `npm install`.
2. Start the web app and API together with `npm run dev`.
3. Open the local Vite address shown in the terminal (normally `http://127.0.0.1:5173`).
4. For a phone on the same Wi-Fi, use `npm run dev:mobile` and open the Vite network address (port `5174`).

To store contact submissions, set `MONGODB_URI` and `MONGODB_DB_NAME` in `.env`; SMTP settings are not required. WhatsApp remains a click-to-chat flow; visitors review the prefilled message and tap Send in WhatsApp. No WhatsApp Business API credentials are needed.

## Production

See [HOSTING.md](HOSTING.md) for Node.js host settings, Docker deployment, environment variables, and post-deploy checks.

Run `npm run build`, then `npm start`. Set `NODE_ENV=production`; the hosting platform supplies `PORT`. See [HOSTING.md](HOSTING.md) for deployment steps.
