import { ArrowRight } from "../components/Icons.jsx";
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
          <a className="text-link" href="#about">A little about me <span aria-hidden="true">↓</span></a>
        </div>
        <div className="hero-footnote"><span>01</span> Design-minded development, from first screen to API.</div>
      </div>

      <div className="hero-art" data-reveal role="img" aria-label="Abstract monogram artwork for Naved Ahmed Ansari">
        <div className="hero-art-top"><span>PORTFOLIO · 2026</span><span>IN / MP</span></div>
        <div className="orbit orbit-outer" />
        <div className="orbit orbit-middle" />
        <div className="orbit orbit-inner" />
        <span className="orbit-point orbit-point-one" />
        <span className="orbit-point orbit-point-two" />
        <div className="hero-monogram"><span>N</span><i>A</i></div>
        <div className="hero-art-caption">
          <span className="caption-rule" />
          <div><strong>Make it useful.</strong><small>Then make it last.</small></div>
          <span className="caption-mark">✳</span>
        </div>
        <span className="hero-serial">NA — 01</span>
      </div>

      <a className="scroll-cue" href="#about"><span className="scroll-line" />Scroll to explore</a>
    </section>
  );
}
