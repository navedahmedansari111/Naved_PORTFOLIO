import { ArrowUpRight } from "./Icons.jsx";

function ProjectArtwork({ variant }) {
  if (variant === "shop") {
    return (
      <div className="artwork artwork-shop" aria-hidden="true">
        <span className="artwork-window"><i /><i /><i /></span>
        <span className="shop-mark">M</span>
        <span className="shop-line shop-line-one" />
        <span className="shop-line shop-line-two" />
        <span className="shop-tile shop-tile-one" />
        <span className="shop-tile shop-tile-two" />
        <span className="shop-tile shop-tile-three" />
        <span className="shop-bag">↗</span>
      </div>
    );
  }

  if (variant === "weather") {
    return (
      <div className="artwork artwork-weather" aria-hidden="true">
        <span className="weather-sun" />
        <span className="weather-cloud"><i /><b /></span>
        <span className="weather-temp">24°</span>
        <span className="weather-caption">PARTLY CLOUDY</span>
        <span className="weather-grid"><i /><i /><i /><i /></span>
      </div>
    );
  }

  if (variant === "hajri") {
    return (
      <div className="artwork artwork-hajri" aria-hidden="true">
        <span className="hajri-index">DH / 01</span>
        <span className="hajri-sidebar"><i /><i /><i /><i /></span>
        <span className="hajri-browser"><i /><i /><i /></span>
        <span className="hajri-heading">Built<br />from<br /><em>scratch.</em></span>
        <span className="hajri-panel" />
        <span className="hajri-accent" />
        <span className="hajri-caption">WEB / EXPERIENCE</span>
      </div>
    );
  }

  return (
    <div className="artwork artwork-portfolio" aria-hidden="true">
      <span className="folio-frame" />
      <span className="folio-sun" />
      <span className="folio-copy"><i /><i /><i /></span>
      <span className="folio-leaf folio-leaf-a" />
      <span className="folio-leaf folio-leaf-b" />
      <span className="folio-stamp">N<span>.</span></span>
    </div>
  );
}

export default function ProjectCard({ project }) {
  return (
    <article className="project-card" data-reveal>
      <ProjectArtwork variant={project.visual} />
      <div className="project-card-content">
        <div className="project-meta">
          <span>{project.number} / {project.kind}</span>
          <ArrowUpRight size={17} />
        </div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <ul className="tag-list" aria-label="Project focus">
          {project.tools.map((tool) => <li key={tool}>{tool}</li>)}
        </ul>
      </div>
    </article>
  );
}
