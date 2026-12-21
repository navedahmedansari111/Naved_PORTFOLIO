import { SectionLabel, SectionTitle } from "../components/SectionHeading.jsx";
import { portfolio } from "../data/portfolio.js";

export default function ServicesSection() {
  return (
    <section className="section services-section page-shell" id="services" aria-labelledby="services-title">
      <SectionLabel number="02">How I can help</SectionLabel>
      <SectionTitle
        id="services-title"
        eyebrow="Web development services"
        title={<>Websites and software,<br /><em>shaped around your work.</em></>}
        note="From a clear first brief to a working product, I build practical digital tools around real user and business needs."
      />

      <div className="services-grid">
        {portfolio.services.map((service, index) => (
          <article className="service-card" data-reveal key={service.title}>
            <span className="service-index">0{index + 1}</span>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
