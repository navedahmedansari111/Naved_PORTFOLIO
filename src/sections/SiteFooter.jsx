import { portfolio } from "../data/portfolio.js";

export default function SiteFooter() {
  return (
    <footer className="site-footer page-shell">
      <a className="footer-top" href="#top" aria-label="Back to top">↑</a>
      <a className="wordmark footer-wordmark" href="#top">
        <span className="wordmark-badge">NA</span>
        <span>{portfolio.shortName}<span className="wordmark-period">.</span></span>
      </a>
      <p>Made with care, in Ratlam.</p>
      <span className="footer-year">© {new Date().getFullYear()} {portfolio.name}</span>
    </footer>
  );
}
