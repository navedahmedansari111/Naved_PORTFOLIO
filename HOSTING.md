# Hosting guide

This project uses React, Tailwind CSS, Express, and MongoDB. In production, Express serves the Vite build, a health endpoint, and a rate-limited contact endpoint. Valid contact form messages are saved in MongoDB's `contact_messages` collection. No SMTP or email notification service is used. Direct email, phone, and WhatsApp links remain available. The site can run on a Node.js host or in Docker.

## Vercel

The root `api/` directory contains Vercel Functions for `/api/contact` and `/api/health`. Vercel can serve the Vite frontend as static assets and deploy these API routes alongside it.

Use these project settings if Vercel does not detect them automatically:

- Framework preset: `Vite`
- Install command: `npm ci`
- Build command: `npm run build`
- Output directory: `dist`
- Node.js version: `20.19` or newer

Add `MONGODB_URI` and `MONGODB_DB_NAME` from `.env.example` in the Vercel project's Environment Variables settings. Keep database credentials server-side; do not prefix them with `VITE_`. Read saved submissions from the `contact_messages` collection in MongoDB Atlas; the site does not expose a public messages endpoint.

Enable access to Vercel system environment variables in the project's Environment Variables settings. The build then uses the production project domain for canonical metadata and `/sitemap.xml` automatically. You can override it by setting `VITE_SITE_URL` to the canonical root URL, for example `https://your-domain.example`. Do not include a path such as `/portfolio` or a trailing query string. For other hosts, set `VITE_SITE_URL` before building.

The contact function applies a five-message, 15-minute rate limit per client IP in each warm function instance. Serverless instances do not share this in-memory counter, so use a shared rate-limit store or Vercel Firewall rules if you need a deployment-wide limit.

## Node.js host

Use Node.js 20.19 or newer. Configure the service with:

- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Health check path: `/api/health`

The server reads the port from `PORT` and listens on `0.0.0.0` in production. Configure this value in the hosting dashboard:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | Supplied by the hosting platform; locally defaults to `5000` |
| `MONGODB_URI` | MongoDB connection string; required to store contact submissions |
| `MONGODB_DB_NAME` | Database name for contact submissions; defaults to the database in the URI |
| `TRUST_PROXY` | Optional trusted proxy hop count, such as `1` behind one reverse proxy |

The contact endpoint accepts at most five messages per IP address every 15 minutes. Configure `TRUST_PROXY` to match the hosting provider's proxy path so rate limiting sees the visitor's IP. MongoDB must be configured for the form to store a message. No SMTP variables are needed.

Set `VITE_SITE_URL` in the hosting environment before building (for example, `https://your-domain.example`) and rebuild after changing it. This creates the canonical URL, structured data, `robots.txt`, and `/sitemap.xml` for the deployed domain.

## Docker

Build from the project root:

```sh
docker build --build-arg VITE_SITE_URL=https://your-domain.example -t naved-portfolio .
```

Replace the example URL with the deployed domain before building so the image contains the matching canonical URL and sitemap. For local-only use, the build argument can be omitted.

Run locally:

```sh
docker run --rm -p 5000:5000 naved-portfolio
```

The site will be available at `http://localhost:5000`. Hosting platforms should route traffic to the container port `5000` and provide `PORT` if they assign a dynamic port. Pass `MONGODB_URI` and `MONGODB_DB_NAME` to the running container; the image excludes `.env` and `node_modules`.

## After deployment

1. Open the deployed site and confirm `/api/health` responds.
2. Submit the contact form and confirm the record appears in MongoDB's `contact_messages` collection.
3. Click the phone link and confirm the device opens its dialer.
4. Click the WhatsApp button and confirm it opens a chat with a starter message; tap Send in WhatsApp to deliver it.
5. Open `/robots.txt` and `/sitemap.xml` on the deployed domain, then submit the sitemap in Google Search Console.
6. Verify the site in Google Search Console and request indexing for the homepage. Search visibility and ranking depend on the domain's history, useful content, links, location, and competition; metadata alone cannot guarantee a first-place result.
