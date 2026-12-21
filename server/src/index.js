import dotenv from "dotenv";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isContactStorageEnabled, saveContactMessage } from "./contactStore.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 5000);
const host = process.env.HOST || (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const distDirectory = path.resolve(currentDirectory, "../../dist");
const indexFile = path.join(distDirectory, "index.html");

if (process.env.NODE_ENV === "production" && !existsSync(indexFile)) {
  console.error("[server] Production build not found. Run npm run build before starting the server.");
  process.exit(1);
}

app.disable("x-powered-by");

const trustedProxyHops = Number(process.env.TRUST_PROXY);
if (Number.isInteger(trustedProxyHops) && trustedProxyHops > 0) {
  app.set("trust proxy", trustedProxyHops);
}

const contactRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({ error: "Too many messages. Please try again in a few minutes." });
  },
});

app.use(
  helmet({
    contentSecurityPolicy: process.env.NODE_ENV === "production"
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'"],
            imgSrc: ["'self'"],
            fontSrc: ["'self'"],
            connectSrc: ["'self'"],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            frameAncestors: ["'none'"],
          },
        }
      : false,
  }),
);

app.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

app.post("/api/contact", contactRateLimit, express.json({ limit: "12kb" }), async (request, response) => {
  const body = request.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return response.status(400).json({ error: "Enter a name, valid email address, and message." });
  }

  if (typeof body.website === "string" && body.website.trim()) {
    return response.status(202).json({ ok: true });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const validEmail = email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (name.length < 2 || name.length > 80 || !validEmail || message.length < 10 || message.length > 2000) {
    return response.status(400).json({ error: "Enter a name, valid email address, and message between 10 and 2,000 characters." });
  }

  let savedToDatabase = false;
  try {
    savedToDatabase = await saveContactMessage({ name, email, message });
  } catch (error) {
    console.error("[server] Contact message could not be saved to MongoDB:", error.message);
    if (isContactStorageEnabled()) {
      return response.status(503).json({ error: "The message could not be saved. Please use the email link or WhatsApp instead." });
    }
  }

  if (savedToDatabase) return response.json({ ok: true });
  return response.status(503).json({ error: "Contact message storage is not configured. Please use the email link or WhatsApp instead." });
});

app.use("/api", (_request, response) => {
  response.status(404).json({ error: "API route not found." });
});

app.use(
  express.static(distDirectory, {
    index: false,
    etag: true,
    maxAge: "1h",
    setHeaders(response, filePath) {
      if (filePath.includes(`${path.sep}assets${path.sep}`)) {
        response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      }
    },
  }),
);

app.use((request, response, next) => {
  const isSpaRoute = request.method === "GET"
    && !request.path.startsWith("/api/")
    && path.extname(request.path) === ""
    && request.accepts("html")
    && existsSync(indexFile);

  if (isSpaRoute) {
    return response.sendFile(indexFile);
  }
  return next();
});

app.use((request, response) => {
  response.status(404).json({ error: "Not found." });
});

app.use((error, _request, response, _next) => {
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
    ? error.status
    : 500;

  if (status >= 500) console.error("[server] Request failed:", error.message);
  const message = status === 413
    ? "Request body is too large."
    : status < 500
      ? "Request could not be processed."
      : "Something went wrong. Please try again shortly.";
  response.status(status).json({ error: message });
});

const server = app.listen(port, host, () => {
  console.info(`[server] Listening on http://${host}:${port}`);
});

async function shutDown() {
  server.close(async () => {
    process.exit(0);
  });
}

process.once("SIGINT", shutDown);
process.once("SIGTERM", shutDown);
