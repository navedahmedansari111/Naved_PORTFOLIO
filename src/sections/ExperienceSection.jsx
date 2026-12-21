import { ArrowUpRight } from "../components/Icons.jsx";
import { SectionLabel, SectionTitle } from "../components/SectionHeading.jsx";
import { portfolio } from "../data/portfolio.js";

export default function ExperienceSection() {
  return (
    <section className="section work-section page-shell" id="work" aria-labelledby="work-title">
      <SectionLabel number="03">Where I’ve worked</SectionLabel>
      <SectionTitle id="work-title" eyebrow="Experience" title={<>Work with<br /><em>purpose.</em></>} note="A couple of steps that shaped how I approach building for the web." />

      <div className="experience-list">
        {portfolio.experience.map((item, index) => (
          <article className="experience-item" data-reveal key={item.company}>
            <div className="experience-index">0{index + 1}</div>
            <div className="experience-main">
              <p className="experience-company">{item.company}</p>
              <h3>{item.title}</h3>
              {item.details.length > 0 && (
                <ul>{item.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
              )}
            </div>
            <span className="experience-arrow" aria-hidden="true"><ArrowUpRight /></span>
          </article>
        ))}
      </div>
    </section>
  );
}
