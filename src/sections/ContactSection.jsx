import { ArrowUpRight, GitHubIcon, LinkedInIcon, PhoneIcon } from "../components/Icons.jsx";
import ContactForm from "../components/ContactForm.jsx";
import { SectionLabel } from "../components/SectionHeading.jsx";
import { portfolio } from "../data/portfolio.js";

export default function ContactSection() {
  const whatsappNumber = portfolio.phoneLink.replace(/\D/g, "");
  const whatsappMessage = encodeURIComponent("Hi Naved, I found your portfolio and would like to connect.");
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <section className="section contact-section page-shell" id="contact" aria-labelledby="contact-title">
      <SectionLabel number="06">Let’s talk</SectionLabel>
      <div className="contact-grid">
        <div className="contact-copy" data-reveal>
          <p className="eyebrow">Have a project in mind?</p>
          <h2 id="contact-title">Good things<br />start with <em>hello.</em></h2>
          <p className="contact-note">Have a question, an idea, or want to connect? Start a WhatsApp chat and I will get back to you.</p>
          <a className="contact-email" href={`mailto:${portfolio.email}`}>{portfolio.email}<ArrowUpRight size={18} /></a>
          <div className="contact-links">
            <a href={`tel:${portfolio.phoneLink}`}><PhoneIcon />Call +91 {portfolio.phone}</a>
            <a href={portfolio.linkedIn} rel="noreferrer" target="_blank"><LinkedInIcon />LinkedIn</a>
            <a href={portfolio.github} rel="noreferrer" target="_blank"><GitHubIcon />GitHub</a>
          </div>
        </div>
        <div className="contact-action" data-reveal>
          <p className="eyebrow">Send a note</p>
          <ContactForm />
          <p className="eyebrow contact-whatsapp-label">Or say hello on WhatsApp</p>
          <a className="button whatsapp-button" href={whatsappUrl} rel="noreferrer" target="_blank">
            Message me on WhatsApp <ArrowUpRight size={18} />
          </a>
          <p className="whatsapp-hint">The chat opens at +91 {portfolio.phone} with a message ready to send.</p>
        </div>
      </div>
    </section>
  );
}
