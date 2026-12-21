import { useState } from "react";
import { portfolio } from "../data/portfolio.js";

const initialForm = { name: "", email: "", message: "", website: "" };
const initialStatus = { kind: "idle", message: "", mailto: "" };

function createMailtoLink({ name, email, message }) {
  const body = `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`;
  return `mailto:${portfolio.email}?subject=Portfolio%20inquiry&body=${encodeURIComponent(body)}`;
}

export default function ContactForm() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState(initialStatus);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setStatus(initialStatus);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const fallbackMailto = createMailtoLink(form);
    setStatus({ kind: "sending", message: "Sending your note…", mailto: "" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
          website: form.website,
        }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatus({
          kind: "error",
          message: result.error || "Your note could not be sent. Please try again or use the email link.",
          mailto: fallbackMailto,
        });
        return;
      }

      setForm(initialForm);
      setStatus({ kind: "success", message: "Thanks, your message has been received.", mailto: "" });
    } catch {
      setStatus({
        kind: "error",
        message: "The contact service could not be reached. Please try again or use the email link.",
        mailto: fallbackMailto,
      });
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label>
        <span>Your name</span>
        <input
          autoComplete="name"
          maxLength={80}
          minLength={2}
          name="name"
          onChange={updateField}
          placeholder="What should I call you?"
          required
          value={form.name}
        />
      </label>
      <label>
        <span>Email address</span>
        <input
          autoComplete="email"
          maxLength={254}
          name="email"
          onChange={updateField}
          placeholder="you@example.com"
          required
          type="email"
          value={form.email}
        />
      </label>
      <label>
        <span>Your message</span>
        <textarea
          maxLength={2000}
          minLength={10}
          name="message"
          onChange={updateField}
          placeholder="Tell me a little about what you have in mind."
          required
          rows={5}
          value={form.message}
        />
      </label>
      <div className="contact-honeypot" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          autoComplete="off"
          id="contact-website"
          name="website"
          onChange={updateField}
          tabIndex={-1}
          value={form.website}
        />
      </div>
      <button className="button button-primary contact-submit" disabled={status.kind === "sending"} type="submit">
        {status.kind === "sending" ? "Sending…" : "Send message"}
      </button>
      <p className={`contact-form-status is-${status.kind}`} aria-live="polite" role="status">
        {status.message}
        {status.mailto && (
          <> <a href={status.mailto}>Open your email app</a></>
        )}
      </p>
    </form>
  );
}
