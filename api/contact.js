import { isContactStorageEnabled, saveContactMessage } from "../server/src/contactStore.js";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const MAX_BODY_BYTES = 12 * 1024;
const rateLimitBuckets = new Map();
let lastRateLimitCleanup = 0;

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

function isRateLimited(ip, now = Date.now()) {
  const current = rateLimitBuckets.get(ip);
  if (current && current.resetAt > now && current.count >= RATE_LIMIT_MAX) {
    return true;
  }

  const bucket = current && current.resetAt > now
    ? current
    : { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  bucket.count += 1;
  rateLimitBuckets.set(ip, bucket);

  if (now - lastRateLimitCleanup > 60_000) {
    for (const [key, value] of rateLimitBuckets) {
      if (value.resetAt <= now) rateLimitBuckets.delete(key);
    }
    lastRateLimitCleanup = now;
  }

  return false;
}

async function readJsonBody(request) {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return { error: "too_large" };
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return { error: "too_large" };
  }

  try {
    return { body: JSON.parse(rawBody) };
  } catch {
    return { error: "invalid_json" };
  }
}

async function handleContact(request) {
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405, { allow: "POST" });
  }

  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(clientIp)) {
    return jsonResponse({ error: "Too many messages. Please try again in a few minutes." }, 429);
  }

  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Send the form as JSON." }, 415);
  }

  const parsed = await readJsonBody(request);
  if (parsed.error === "too_large") {
    return jsonResponse({ error: "Request body is too large." }, 413);
  }
  if (parsed.error || !parsed.body || typeof parsed.body !== "object" || Array.isArray(parsed.body)) {
    return jsonResponse({ error: "Enter a name, valid email address, and message." }, 400);
  }

  const body = parsed.body;
  if (typeof body.website === "string" && body.website.trim()) {
    return jsonResponse({ ok: true }, 202);
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const validEmail = email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (name.length < 2 || name.length > 80 || !validEmail || message.length < 10 || message.length > 2000) {
    return jsonResponse({
      error: "Enter a name, valid email address, and message between 10 and 2,000 characters.",
    }, 400);
  }

  let savedToDatabase = false;
  try {
    savedToDatabase = await saveContactMessage({ name, email, message });
  } catch (error) {
    console.error("[api/contact] Contact message could not be saved to MongoDB:", error.message);
    if (isContactStorageEnabled()) {
      return jsonResponse({ error: "The message could not be saved. Please use the email link or WhatsApp instead." }, 503);
    }
  }

  if (savedToDatabase) return jsonResponse({ ok: true });
  return jsonResponse({
    error: "Contact message storage is not configured. Please use the email link or WhatsApp instead.",
  }, 503);
}

export default {
  fetch: handleContact,
};
