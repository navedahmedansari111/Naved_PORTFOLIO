import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import path from "node:path";
import { createServer as createNetServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer as createViteServer } from "vite";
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
    assert.match(markup, /<form class="contact-form">/);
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
    assert.ok(site.headers.get("content-security-policy"));
    assert.equal(site.headers.get("x-powered-by"), null);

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
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (serverProcess.exitCode !== null) {
      assert.fail(`Production server exited before becoming ready. ${getOutput()}`);
    }

    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch {
      // The server may still be binding its port.
    }

    await delay(50);
  }

  assert.fail(`Production server did not become ready. ${getOutput()}`);
}
