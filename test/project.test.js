import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createServer as createNetServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { build as viteBuild, createServer as createViteServer } from "vite";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("frontend renders the contact links and accessible social icons", async () => {
  const vite = await createViteServer({
    configFile: path.join(projectRoot, "vite.config.js"),
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });

  try {
    const { default: App } = await vite.ssrLoadModule("/src/App.jsx");
    const markup = renderToStaticMarkup(React.createElement(App));

    assert.match(markup, /href="mailto:navedadev@gmail\.com"/);
    assert.match(markup, /href="tel:\+919691298106"/);
    assert.match(markup, /href="https:\/\/wa\.me\/919691298106\?/);
    assert.match(markup, /href="https:\/\/www\.linkedin\.com\/in\/naved-ahmed-ansari\/"/);
    assert.match(markup, /href="https:\/\/github\.com\/navedahmedansari111"/);
    assert.match(markup, /src="\/heropic\.jpeg"/);
    assert.match(markup, /alt="Illustration of Naved Ahmed Ansari coding at a desk with dual monitors"/);
    assert.match(markup, /class="ticker" aria-hidden="true"/);
    assert.match(markup, /<form[^>]*class="contact-form"/);
    assert.match(markup, /name="message"/);
  } finally {
    await vite.close();
  }
});

test("production server serves health, app routes, and proper 404 responses", async () => {
  const port = await getAvailablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const serverProcess = spawn(process.execPath, [path.join(projectRoot, "server/src/index.js")], {
    cwd: projectRoot,
    env: {
      ...process.env,
      NODE_ENV: "production",
      HOST: "127.0.0.1",
      PORT: String(port),
      SMTP_HOST: "ignored.example",
      SMTP_USER: "unused-user",
      SMTP_PASS: "unused-password",
      MONGODB_URI: "",
      MONGODB_DB_NAME: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let serverOutput = "";
  serverProcess.stdout.setEncoding("utf8").on("data", (chunk) => { serverOutput += chunk; });
  serverProcess.stderr.setEncoding("utf8").on("data", (chunk) => { serverOutput += chunk; });

  try {
    await waitForServer(baseUrl, serverProcess, () => serverOutput);

    const health = await fetch(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { ok: true });

    const site = await fetch(`${baseUrl}/`);
    const html = await site.text();
    assert.equal(site.status, 200);
    assert.match(html, /<div id="root"><\/div>/);
    assert.match(html, /\/assets\/index-[^" ]+\.js/);
    assert.match(html, /<link rel="alternate" type="text\/plain" href="[^"]*\/llms\.txt"/);
    assert.match(html, /<link rel="alternate" type="text\/plain" href="[^"]*\/llms-full\.txt"/);
    assert.match(html, /<noscript>[\s\S]*Naved Ahmed Ansari[\s\S]*Daily Hajri Web App[\s\S]*<\/noscript>/);
    assert.ok(site.headers.get("content-security-policy"));
    assert.equal(site.headers.get("x-powered-by"), null);

    const llms = await fetch(`${baseUrl}/llms.txt`);
    const llmsText = await llms.text();
    assert.equal(llms.status, 200);
    assert.match(llms.headers.get("content-type") || "", /text\/plain/i);
    assert.match(llmsText, /# Naved Ahmed Ansari/);
    assert.match(llmsText, /llms-full\.txt/);

    const llmsFull = await fetch(`${baseUrl}/llms-full.txt`);
    const llmsFullText = await llmsFull.text();
    assert.equal(llmsFull.status, 200);
    assert.match(llmsFull.headers.get("content-type") || "", /text\/plain/i);
    assert.match(llmsFullText, /## Skills & Toolkit/);
    assert.match(llmsFullText, /Daily Hajri Web App/);
    assert.match(llmsFullText, /navedadev@gmail\.com/);

    const robots = await fetch(`${baseUrl}/robots.txt`);
    const robotsText = await robots.text();
    assert.equal(robots.status, 200);
    assert.match(robots.headers.get("content-type") || "", /text\/plain/i);
    assert.match(robotsText, /User-agent: GPTBot\nAllow: \/\nDisallow: \/api\//);
    assert.match(robotsText, /User-agent: ClaudeBot\nAllow: \/\nDisallow: \/api\//);
    assert.match(robotsText, /User-agent: PerplexityBot\nAllow: \/\nDisallow: \/api\//);

    const deepLink = await fetch(`${baseUrl}/projects/preview`);
    assert.equal(deepLink.status, 200);
    assert.match(await deepLink.text(), /<div id="root"><\/div>/);

    const missingAsset = await fetch(`${baseUrl}/assets/missing.js`);
    assert.equal(missingAsset.status, 404);
    assert.deepEqual(await missingAsset.json(), { error: "Not found." });

    const missingApi = await fetch(`${baseUrl}/api/missing`);
    assert.equal(missingApi.status, 404);
    assert.deepEqual(await missingApi.json(), { error: "API route not found." });

    const invalidContact = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "A", email: "invalid", message: "short" }),
    });
    assert.equal(invalidContact.status, 400);

    const spamContact = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Bot sender",
        email: "bot@example.com",
        message: "This is an automated message.",
        website: "https://spam.example",
      }),
    });
    assert.equal(spamContact.status, 202);
    assert.deepEqual(await spamContact.json(), { ok: true });

    const noMongoContact = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test visitor",
        email: "visitor@example.com",
        message: "Please contact me about a project.",
      }),
    });
    assert.equal(noMongoContact.status, 503);
    assert.match((await noMongoContact.json()).error, /storage is not configured/i);

    for (let attempt = 0; attempt < 3; attempt += 1) {
      const limitedContact = await fetch(`${baseUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Test visitor",
          email: "visitor@example.com",
          message: "Please contact me about a project.",
        }),
      });
      assert.equal(limitedContact.status, attempt < 2 ? 503 : 429);
    }
  } finally {
    if (serverProcess.exitCode === null) {
      const exited = once(serverProcess, "exit");
      serverProcess.kill("SIGTERM");
      await Promise.race([exited, delay(1500)]);
    }
  }
});

test("Vercel handlers expose health and MongoDB-only contact behavior", async () => {
  const envKeys = ["MONGODB_URI", "MONGODB_DB_NAME", "SMTP_HOST", "SMTP_USER", "SMTP_PASS"];
  const previousEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  Object.assign(process.env, {
    MONGODB_URI: "",
    MONGODB_DB_NAME: "",
    SMTP_HOST: "ignored.example",
    SMTP_USER: "unused-user",
    SMTP_PASS: "unused-password",
  });

  try {
    const healthFunction = await import("../api/health.js");
    const contactFunction = await import("../api/contact.js");

    const health = await healthFunction.default.fetch(new Request("https://portfolio.example/api/health"));
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { ok: true });

    const invalidContact = await contactFunction.default.fetch(new Request("https://portfolio.example/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Forwarded-For": "192.0.2.50",
      },
      body: JSON.stringify({ name: "A", email: "invalid", message: "short" }),
    }));
    assert.equal(invalidContact.status, 400);

    const noMongoContact = await contactFunction.default.fetch(new Request("https://portfolio.example/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Forwarded-For": "192.0.2.51",
      },
      body: JSON.stringify({
        name: "Test visitor",
        email: "visitor@example.com",
        message: "Please contact me about a project.",
      }),
    }));
    assert.equal(noMongoContact.status, 503);
    assert.match((await noMongoContact.json()).error, /storage is not configured/i);
  } finally {
    for (const key of envKeys) {
      if (previousEnv[key] === undefined) delete process.env[key];
      else process.env[key] = previousEnv[key];
    }
  }
});

test("production build with VITE_SITE_URL emits structured data, sitemap, and AI discovery files", async () => {
  const tempOutDir = await mkdtemp(path.join(os.tmpdir(), "portfolio-ai-build-"));
  const previousSiteUrl = process.env.VITE_SITE_URL;
  process.env.VITE_SITE_URL = "https://portfolio.example";

  try {
    await viteBuild({
      configFile: path.join(projectRoot, "vite.config.js"),
      build: { outDir: tempOutDir, emptyOutDir: true },
      logLevel: "silent",
    });

    const html = await readFile(path.join(tempOutDir, "index.html"), "utf8");
    const robots = await readFile(path.join(tempOutDir, "robots.txt"), "utf8");
    const sitemap = await readFile(path.join(tempOutDir, "sitemap.xml"), "utf8");
    const llms = await readFile(path.join(tempOutDir, "llms.txt"), "utf8");

    assert.match(html, /href="https:\/\/portfolio\.example\/llms\.txt"/);
    assert.match(html, /href="https:\/\/portfolio\.example\/llms-full\.txt"/);
    assert.match(html, /<div id="root"><\/div>/);
    assert.match(robots, /Sitemap: https:\/\/portfolio\.example\/sitemap\.xml/);
    assert.match(sitemap, /<loc>https:\/\/portfolio\.example\/<\/loc>/);
    assert.match(llms, /https:\/\/portfolio\.example\/llms-full\.txt/);

    const ldJsonMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ldJsonMatch, "expected JSON-LD script in built HTML");
    const graph = JSON.parse(ldJsonMatch[1])["@graph"];
    const types = new Set(graph.map((node) => node["@type"]));
    assert.ok(types.has("Person"));
    assert.ok(types.has("WebSite"));
    assert.ok(types.has("ProfilePage"));
    assert.ok(types.has("ItemList"));

    const person = graph.find((node) => node["@type"] === "Person");
    assert.ok(person.hasOfferCatalog?.itemListElement?.length > 0);
    assert.ok(person.knowsLanguage?.includes("English"));
    assert.ok(person.hasCredential?.length > 0);
  } finally {
    if (previousSiteUrl === undefined) delete process.env.VITE_SITE_URL;
    else process.env.VITE_SITE_URL = previousSiteUrl;
    await rm(tempOutDir, { recursive: true, force: true });
  }
});

async function getAvailablePort() {
  const listener = createNetServer();
  await new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", resolve);
  });
  const { port } = listener.address();
  await new Promise((resolve, reject) => listener.close((error) => error ? reject(error) : resolve()));
  return port;
}

async function waitForServer(baseUrl, serverProcess, getOutput) {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    if (serverProcess.exitCode !== null) {
      assert.fail(`Production server exited before becoming ready. ${getOutput()}`);
    }

    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch {
      // The server may still be binding its port.
    }

    await delay(100);
  }

  assert.fail(`Production server did not become ready. ${getOutput()}`);
}
