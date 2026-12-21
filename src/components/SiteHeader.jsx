import { useEffect, useState } from "react";
import { portfolio } from "../data/portfolio.js";
import { MenuIcon, MoonIcon, SunIcon } from "./Icons.jsx";

const links = [
  ["About", "about"],
  ["Services", "services"],
  ["Work", "work"],
  ["Projects", "projects"],
  ["Contact", "contact"],
];

function getInitialTheme() {
  try {
    return localStorage.getItem("portfolio-theme") === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export default function SiteHeader() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Theme still works for this visit when storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <a className="wordmark" href="#top" onClick={closeMenu} aria-label={`${portfolio.name}, home`}>
        <span className="wordmark-badge">NA</span>
        <span>{portfolio.shortName}<span className="wordmark-period">.</span></span>
      </a>

      <nav className={`main-nav${menuOpen ? " is-open" : ""}`} id="site-navigation" aria-label="Main navigation">
        {links.map(([label, id]) => (
          <a key={id} href={`#${id}`} onClick={closeMenu}>{label}</a>
        ))}
      </nav>

      <div className="header-actions">
        <button
          className="theme-toggle"
          type="button"
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
          onClick={() => setTheme((current) => current === "light" ? "dark" : "light")}
        >
          {theme === "light" ? <MoonIcon /> : <SunIcon />}
        </button>
        <a className="header-cta" href="#contact">
          Say hello <span aria-hidden="true">↗</span>
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <MenuIcon open={menuOpen} />
        </button>
      </div>
    </header>
  );
}
