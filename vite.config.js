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

const AI_CRAWLER_AGENTS = [
  "*",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function toAbsoluteUrl(siteUrl, assetPath) {
  return siteUrl ? `${siteUrl}${assetPath}` : assetPath;
}

function createStructuredData(siteUrl) {
  const personId = `${siteUrl}/#person`;
  const websiteId = `${siteUrl}/#website`;
  const whatsappNumber = portfolio.phoneLink.replace(/\D/g, "");
  const primaryExperience = portfolio.experience[0];
  const alumniSchools = portfolio.education
    .filter((item) => item.school)
    .map((item) => ({
      "@type": "EducationalOrganization",
      name: item.school,
    }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: portfolio.name,
        url: `${siteUrl}/`,
        image: `${siteUrl}/heropic.jpeg`,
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
        sameAs: [portfolio.linkedIn, portfolio.github, `https://wa.me/${whatsappNumber}`],
        knowsAbout: portfolio.skills.flatMap((group) => group.items),
        knowsLanguage: portfolio.languages,
        ...(primaryExperience
          ? { worksFor: { "@type": "Organization", name: primaryExperience.company } }
          : {}),
        ...(alumniSchools.length > 0 ? { alumniOf: alumniSchools } : {}),
        hasCredential: portfolio.education.map((item) => ({
          "@type": "EducationalOccupationalCredential",
          name: item.course,
          dateCreated: item.year,
          ...(item.school
            ? { recognizedBy: { "@type": "EducationalOrganization", name: item.school } }
            : {}),
        })),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Web development services",
          itemListElement: portfolio.services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.title,
              description: service.description,
              provider: { "@id": personId },
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: `${portfolio.name} | Portfolio`,
        url: `${siteUrl}/`,
        description: portfolio.intro,
        inLanguage: "en-IN",
        author: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${siteUrl}/#profilepage`,
        url: `${siteUrl}/`,
        name: `${portfolio.name} | ${portfolio.role}`,
        inLanguage: "en-IN",
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
      },
      {
        "@type": "ItemList",
        "@id": `${siteUrl}/#projects`,
        name: "Selected projects",
        itemListElement: portfolio.projects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CreativeWork",
            name: project.title,
            genre: project.kind,
            description: project.description,
            keywords: project.tools.join(", "),
            author: { "@id": personId },
          },
        })),
      },
    ],
  };
}

function createLlmsTxt(siteUrl) {
  const pageUrl = (hash) => toAbsoluteUrl(siteUrl, `/${hash}`);
  const fullProfileUrl = toAbsoluteUrl(siteUrl, "/llms-full.txt");
  const resumeUrl = toAbsoluteUrl(siteUrl, portfolio.resume);
  const whatsappNumber = portfolio.phoneLink.replace(/\D/g, "");

  return [
    `# ${portfolio.name} — ${portfolio.role}`,
    "",
    `> ${portfolio.intro}`,
    "",
    `Location: ${portfolio.location}`,
    `Summary: ${portfolio.summary}`,
    "",
    "## AI-readable documentation",
    "",
    `- [Full portfolio profile](${fullProfileUrl}): Complete plain-text details on skills, services, experience, projects, education, languages, and contact info.`,
    `- [Resume (PDF)](${resumeUrl}): Downloadable resume.`,
    "",
    "## Portfolio sections",
    "",
    `- [About & Toolkit](${pageUrl("#about")}): Background and technical skills.`,
    `- [Services](${pageUrl("#services")}): Custom business websites, React/MERN web apps, and custom software / ERP systems.`,
    `- [Experience](${pageUrl("#work")}): Work history at ${portfolio.experience.map((item) => item.company).join(" and ")}.`,
    `- [Selected Projects](${pageUrl("#projects")}): ${portfolio.projects.map((project) => project.title).join(", ")}.`,
    `- [Education](${pageUrl("#education")}): Academic background and languages (${portfolio.languages.join(", ")}).`,
    `- [Contact](${pageUrl("#contact")}): Contact form, email, phone, and WhatsApp.`,
    "",
    "## Contact & Profiles",
    "",
    `- Email: ${portfolio.email}`,
    `- Phone: ${portfolio.phoneLink}`,
    `- WhatsApp: https://wa.me/${whatsappNumber}`,
    `- LinkedIn: ${portfolio.linkedIn}`,
    `- GitHub: ${portfolio.github}`,
    "",
  ].join("\n");
}

function createLlmsFullTxt(siteUrl) {
  const resumeUrl = toAbsoluteUrl(siteUrl, portfolio.resume);
  const homeUrl = toAbsoluteUrl(siteUrl, "/");
  const whatsappNumber = portfolio.phoneLink.replace(/\D/g, "");

  const skillsBlock = portfolio.skills
    .map((group) => `- **${group.label}:** ${group.items.join(", ")}`)
    .join("\n");

  const servicesBlock = portfolio.services
    .map((service) => `### ${service.title}\n${service.description}`)
    .join("\n\n");

  const experienceBlock = portfolio.experience
    .map((item) => {
      const details = item.details.length > 0
        ? `\n${item.details.map((detail) => `- ${detail}`).join("\n")}`
        : "";
      return `### ${item.title} — ${item.company}${details}`;
    })
    .join("\n\n");

  const projectsBlock = portfolio.projects
    .map((project) => [
      `### ${project.number}. ${project.title} (${project.kind})`,
      project.description,
      `Tools / focus: ${project.tools.join(", ")}`,
    ].join("\n"))
    .join("\n\n");

  const educationBlock = portfolio.education
    .map((item) => `- **${item.course}** (${item.year})${item.school ? ` — ${item.school}` : ""}`)
    .join("\n");

  return [
    `# ${portfolio.name}`,
    "",
    `> ${portfolio.role} based in ${portfolio.location}.`,
    "",
    `Portfolio: ${homeUrl}`,
    `Resume: ${resumeUrl}`,
    "",
    "## Intro",
    "",
    portfolio.intro,
    "",
    "## Summary",
    "",
    portfolio.summary,
    "",
    "## Skills & Toolkit",
    "",
    skillsBlock,
    "",
    "## Services",
    "",
    servicesBlock,
    "",
    "## Experience",
    "",
    experienceBlock,
    "",
    "## Selected Projects",
    "",
    projectsBlock,
    "",
    "## Education",
    "",
    educationBlock,
    "",
    "## Languages",
    "",
    portfolio.languages.join(", "),
    "",
    "## Contact",
    "",
    `- Email: ${portfolio.email}`,
    `- Phone: ${portfolio.phoneLink}`,
    `- WhatsApp: https://wa.me/${whatsappNumber}`,
    `- LinkedIn: ${portfolio.linkedIn}`,
    `- GitHub: ${portfolio.github}`,
    "",
  ].join("\n");
}

function createRobotsTxt(siteUrl) {
  const blocks = AI_CRAWLER_AGENTS.map((agent) => [
    `User-agent: ${agent}`,
    "Allow: /",
    "Disallow: /api/",
  ].join("\n"));

  if (siteUrl) {
    blocks.push(`Sitemap: ${siteUrl}/sitemap.xml`);
  }

  return `${blocks.join("\n\n")}\n`;
}

function createNoscriptHtml() {
  const skillsHtml = portfolio.skills
    .map((group) => `<li><strong>${escapeHtml(group.label)}:</strong> ${escapeHtml(group.items.join(", "))}</li>`)
    .join("");
  const servicesHtml = portfolio.services
    .map((service) => `<li><h3>${escapeHtml(service.title)}</h3><p>${escapeHtml(service.description)}</p></li>`)
    .join("");
  const experienceHtml = portfolio.experience
    .map((item) => `<li><strong>${escapeHtml(item.title)}</strong> — ${escapeHtml(item.company)}</li>`)
    .join("");
  const projectsHtml = portfolio.projects
    .map((project) => (
      `<li><h3>${escapeHtml(project.number)} / ${escapeHtml(project.title)} (${escapeHtml(project.kind)})</h3>`
      + `<p>${escapeHtml(project.description)}</p>`
      + `<p>Tools: ${escapeHtml(project.tools.join(", "))}</p></li>`
    ))
    .join("");
  const educationHtml = portfolio.education
    .map((item) => (
      `<li><strong>${escapeHtml(item.course)}</strong> (${escapeHtml(item.year)})`
      + `${item.school ? ` — ${escapeHtml(item.school)}` : ""}</li>`
    ))
    .join("");
  const whatsappNumber = portfolio.phoneLink.replace(/\D/g, "");

  return [
    `<header><h1>${escapeHtml(portfolio.name)} — ${escapeHtml(portfolio.role)}</h1>`,
    `<p>${escapeHtml(portfolio.location)}</p></header>`,
    "<main>",
    `<section><h2>About</h2><p>${escapeHtml(portfolio.intro)}</p><p>${escapeHtml(portfolio.summary)}</p></section>`,
    `<section><h2>Skills</h2><ul>${skillsHtml}</ul></section>`,
    `<section><h2>Services</h2><ul>${servicesHtml}</ul></section>`,
    `<section><h2>Experience</h2><ul>${experienceHtml}</ul></section>`,
    `<section><h2>Selected Projects</h2><ul>${projectsHtml}</ul></section>`,
    `<section><h2>Education</h2><ul>${educationHtml}</ul><p>Languages: ${escapeHtml(portfolio.languages.join(", "))}</p></section>`,
    `<section><h2>Contact</h2><ul>`,
    `<li>Email: <a href="mailto:${escapeHtml(portfolio.email)}">${escapeHtml(portfolio.email)}</a></li>`,
    `<li>Phone: <a href="tel:${escapeHtml(portfolio.phoneLink)}">${escapeHtml(portfolio.phoneLink)}</a></li>`,
    `<li>WhatsApp: <a href="https://wa.me/${escapeHtml(whatsappNumber)}">Chat on WhatsApp</a></li>`,
    `<li>LinkedIn: <a href="${escapeHtml(portfolio.linkedIn)}">${escapeHtml(portfolio.linkedIn)}</a></li>`,
    `<li>GitHub: <a href="${escapeHtml(portfolio.github)}">${escapeHtml(portfolio.github)}</a></li>`,
    `<li>Resume: <a href="${escapeHtml(portfolio.resume)}">Download resume (PDF)</a></li>`,
    "</ul></section>",
    "</main>",
  ].join("");
}

function seoPlugin(siteUrl) {
  const llmsTxt = createLlmsTxt(siteUrl);
  const llmsFullTxt = createLlmsFullTxt(siteUrl);
  const robotsTxt = createRobotsTxt(siteUrl);

  return {
    name: "portfolio-seo",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = request.url?.split("?")[0];
        const staticTextFiles = {
          "/llms.txt": llmsTxt,
          "/llms-full.txt": llmsFullTxt,
          "/robots.txt": robotsTxt,
        };

        if (request.method === "GET" && pathname && pathname in staticTextFiles) {
          response.setHeader("Content-Type", "text/plain; charset=utf-8");
          response.end(staticTextFiles[pathname]);
          return;
        }
        next();
      });
    },
    transformIndexHtml: {
      order: "post",
      handler(html) {
        const tags = [
          {
            tag: "noscript",
            children: createNoscriptHtml(),
            injectTo: "body",
          },
        ];

        if (!siteUrl) return { html, tags };

        const ogImageUrl = `${siteUrl}/og-image.png`;
        const structuredData = JSON.stringify(createStructuredData(siteUrl)).replace(/</g, "\\u003c");
        return {
          html: html
            .replaceAll('content="/og-image.png"', `content="${ogImageUrl}"`)
            .replaceAll('href="/llms.txt"', `href="${siteUrl}/llms.txt"`)
            .replaceAll('href="/llms-full.txt"', `href="${siteUrl}/llms-full.txt"`),
          tags: [
            ...tags,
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
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: robotsTxt,
      });
      this.emitFile({
        type: "asset",
        fileName: "llms.txt",
        source: llmsTxt,
      });
      this.emitFile({
        type: "asset",
        fileName: "llms-full.txt",
        source: llmsFullTxt,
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
