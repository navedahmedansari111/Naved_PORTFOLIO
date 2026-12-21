import ProjectCard from "../components/ProjectCard.jsx";
import { SectionLabel, SectionTitle } from "../components/SectionHeading.jsx";
import { portfolio } from "../data/portfolio.js";

export default function ProjectsSection() {
  return (
    <section className="section projects-section page-shell" id="projects" aria-labelledby="projects-title">
      <SectionLabel number="04">Selected projects</SectionLabel>
      <SectionTitle id="projects-title" eyebrow="Things I’ve worked on" title={<>A few things,<br /><em>made real.</em></>} note="A selection of front-end and full-stack work, using the tools I enjoy building with." />
      <div className="projects-grid">
        {portfolio.projects.map((project) => <ProjectCard key={project.number} project={project} />)}
      </div>
    </section>
  );
}
