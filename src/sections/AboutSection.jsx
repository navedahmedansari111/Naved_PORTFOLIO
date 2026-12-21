import { SectionLabel, SectionTitle } from "../components/SectionHeading.jsx";
import { portfolio } from "../data/portfolio.js";

export default function AboutSection() {
  return (
    <section className="section about-section page-shell" id="about" aria-labelledby="about-title">
      <SectionLabel number="01">A bit about me</SectionLabel>
      <SectionTitle
        id="about-title"
        eyebrow="The person behind the pixels"
        title={<>Technology should feel<br /><em>clear, not complicated.</em></>}
        note="Good work starts with listening. Then it takes clear thinking, careful details and code that the next person can understand."
      />

      <div className="about-grid">
        <div className="about-copy" data-reveal>
          <p className="about-lead">I’m {portfolio.name}, a developer working across the MERN stack.</p>
          <p>{portfolio.summary}</p>
          <div className="about-location"><span className="location-pin" aria-hidden="true">⌖</span> Based in {portfolio.location}</div>
        </div>

        <div className="skill-board" data-reveal>
          <div className="skill-board-head"><span>TOOLKIT</span><span>01 — 03</span></div>
          {portfolio.skills.map((group, index) => (
            <div className="skill-group" key={group.label}>
              <div className="skill-group-title"><span>0{index + 1}</span><h3>{group.label}</h3></div>
              <ul className="tag-list">
                {group.items.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </div>
          ))}
          <div className="skill-board-foot"><span>AND ALWAYS LEARNING</span><span>↗</span></div>
        </div>
      </div>
    </section>
  );
}
