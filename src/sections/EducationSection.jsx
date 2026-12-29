import { SectionLabel } from "../components/SectionHeading.jsx";
import { portfolio } from "../data/portfolio.js";

export default function EducationSection() {
  return (
    <section className="section education-section page-shell" id="education" aria-labelledby="education-title">
      <SectionLabel number="05">The foundations</SectionLabel>
      <div className="education-grid">
        <div data-reveal>
          <p className="eyebrow">Learning &amp; growing</p>
          <h2 id="education-title">Built on a<br /><em>solid start.</em></h2>
          <div className="language-line"><span>LANGUAGES</span>{portfolio.languages.map((language) => <b key={language}>{language}</b>)}</div>
        </div>
        <div className="education-list">
          {portfolio.education.map((item) => (
            <article className="education-item" data-reveal key={item.course}>
              <span className="education-year">{item.year}</span>
              <div><h3>{item.course}</h3>{item.school && <p>{item.school}</p>}</div>
              <span className="education-mark" aria-hidden="true">↗</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
