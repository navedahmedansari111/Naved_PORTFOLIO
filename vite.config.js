import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { portfolio } from "./src/data/portfolio.js";

function getSiteUrl(value) {
  if (!value?.trim()) return "";

  let url;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error("VITE_SITE_URL must be a valid absolute URL, such as https://example.com.");
  }

  if (!(["http:", "https:"].includes(url.protocol)) || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("VITE_SITE_URL must be the site's root URL, such as https://example.com.");
  }

  return url.origin;
}

function resolveSiteUrl(env) {
  const configuredSiteUrl = env.VITE_SITE_URL?.trim();
  if (configuredSiteUrl) return getSiteUrl(configuredSiteUrl);

  const vercelProductionDomain = (
    env.VITE_VERCEL_PROJECT_PRODUCTION_URL
    || process.env.VITE_VERCEL_PROJECT_PRODUCTION_URL
    || process.env.VERCEL_PROJECT_PRODUCTION_URL
  )?.trim();

  return vercelProductionDomain ? getSiteUrl(`https://${vercelProductionDomain}`) : "";
}

function createStructuredData(siteUrl) {
  const personId = `${siteUrl}/#person`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: portfolio.name,
        url: `${siteUrl}/`,
        jobTitle: portfolio.role,
        description: portfolio.summary,
        email: portfolio.email,
        telephone: portfolio.phoneLink,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Ratlam",
          addressRegion: "Madhya Pradesh",
          addressCountry: "IN",
        },
        sameAs: [portfolio.linkedIn, portfolio.github],
        knowsAbout: portfolio.skills.flatMap((group) => group.items),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: `${portfolio.name} | Portfolio`,
        url: `${siteUrl}/`,
        inLanguage: "en-IN",
        author: { "@id": personId },
      },
    ],
  };
}

function seoPlugin(siteUrl) {
  return {
    name: "portfolio-seo",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        if (!siteUrl) return html;

        const ogImageUrl = `${siteUrl}/og-image.png`;
        const structuredData = JSON.stringify(createStructuredData(siteUrl)).replace(/</g, "\\u003c");
        return {
          html: html.replaceAll('content="/og-image.png"', `content="${ogImageUrl}"`),
          tags: [
            { tag: "link", attrs: { rel: "canonical", href: `${siteUrl}/` }, injectTo: "head" },
            { tag: "meta", attrs: { property: "og:url", content: `${siteUrl}/` }, injectTo: "head" },
            {
              tag: "script",
              attrs: { type: "application/ld+json" },
              children: structuredData,
              injectTo: "head",
            },
          ],
        };
      },
    },
    generateBundle() {
      const sitemapLine = siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : "";
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *\nAllow: /\n${sitemapLine}`,
      });

      if (siteUrl) {
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            `  <url><loc>${siteUrl}/</loc></url>`,
            "</urlset>",
          ].join("\n"),
        });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = resolveSiteUrl(env);

  return {
    plugins: [react(), tailwindcss(), seoPlugin(siteUrl)],
    server: {
      proxy: {
        "/api": "http://127.0.0.1:5000",
      },
    },
  };
});
