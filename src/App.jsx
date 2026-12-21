import ProjectTicker from "./components/ProjectTicker.jsx";
import SiteHeader from "./components/SiteHeader.jsx";
import useScrollReveal from "./hooks/useScrollReveal.js";
import SiteFooter from "./sections/SiteFooter.jsx";
import AboutSection from "./sections/AboutSection.jsx";
import ContactSection from "./sections/ContactSection.jsx";
import EducationSection from "./sections/EducationSection.jsx";
import ExperienceSection from "./sections/ExperienceSection.jsx";
import HeroSection from "./sections/HeroSection.jsx";
import ProjectsSection from "./sections/ProjectsSection.jsx";
import ServicesSection from "./sections/ServicesSection.jsx";

export default function App() {
  useScrollReveal();

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <HeroSection />
        <ProjectTicker />
        <AboutSection />
        <ServicesSection />
        <ExperienceSection />
        <ProjectsSection />
        <EducationSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
