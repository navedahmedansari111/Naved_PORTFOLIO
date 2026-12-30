import { ArrowRight, DownloadIcon } from "../components/Icons.jsx";
import { portfolio } from "../data/portfolio.js";

export default function HeroSection() {
  return (
    <section className="hero page-shell" id="top" aria-labelledby="hero-title">
      <div className="hero-copy" data-reveal>
        <div className="eyebrow hero-eyebrow">
          <span className="status-dot" />
          {portfolio.role} <span className="eyebrow-divider">/</span> {portfolio.location}
        </div>
        <h1 id="hero-title">Websites &amp; software,<br /><em>made with care.</em></h1>
        <p className="hero-intro">{portfolio.intro}</p>
        <div className="hero-actions flex items-center gap-2">
          <a className="button button-primary" href="#projects">See selected work <ArrowRight /></a>
          <a
            className="button button-secondary"
            href={portfolio.resume}
            download="Naved-Ahmed-Ansari-Resume.pdf"
          >
            Download resume <DownloadIcon />
          </a>
          <a className="text-link" href="#about">A little about me <span aria-hidden="true">↓</span></a>
        </div>
        <div className="hero-footnote"><span>01</span> Design-minded development, from first screen to API.</div>
      </div>

      <figure className="hero-art" data-reveal>
        <img
          className="hero-image"
          src="/heropic.jpeg"
          alt="Illustration of Naved Ahmed Ansari coding at a desk with dual monitors"
          width="1600"
          height="1600"
          decoding="async"
          fetchPriority="high"
        />
      </figure>

      <a className="scroll-cue" href="#about"><span className="scroll-line" />Scroll to explore</a>
    </section>
  );
}
