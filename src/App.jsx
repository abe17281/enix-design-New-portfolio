import { useState, useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, Menu } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import projects from "./data/projects";
import ProjectDetails from "./pages/ProjectDetails";
import "./App.css";




function App() {
  const [servicesVisible, setServicesVisible] = useState(false);
  const servicesRef = useRef(null);
  const [contactVisible, setContactVisible] = useState(false);
const contactRef = useRef(null);
  useEffect(() => {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        setServicesVisible(true);
        observer.disconnect();
      }
    },
    { threshold: 0.15 }
  );

  if (servicesRef.current) {
    observer.observe(servicesRef.current);
  }

  return () => observer.disconnect();
}, []);
useEffect(() => {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        setContactVisible(true);
        observer.disconnect();
      }
    },
    { threshold: 0.15 }
  );

  if (contactRef.current) {
    observer.observe(contactRef.current);
  }

  return () => observer.disconnect();
}, []);
  const location = useLocation();

  if (location.pathname.startsWith("/projects/")) {
    return <ProjectDetails />;
  }

  return (
    <main>
      <nav className="navbar">
        <a href="#" className="logo">
  <img src="/images/brand/svg.svg" alt="Enix Design" className="brand-logo" />
</a>
        <div className="nav-links">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>
        <a href="#contact" className="nav-cta">Let's talk <ArrowUpRight size={16} /></a>
        <button className="mobile-menu" aria-label="Open menu"><Menu /></button>
      </nav>

      <section className="hero">
        <p className="eyebrow">INDEPENDENT CREATIVE DESIGNER · NIGERIA</p>
        <h1>Ideas into<br /><span>visual impact.</span></h1>
        <div className="hero-bottom">
          <p>
            I create thoughtful visual experiences that help brands
            communicate, connect and stand out.
          </p>
          <a href="#work" className="explore">
            EXPLORE SELECTED WORK <ArrowDown size={16} />
          </a>
        </div>
        <div className="hero-index">CREATIVE DESIGN · BRAND IDENTITY · VISUAL STORYTELLING</div>
      </section>

      <section className="work-section" id="work">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A SELECTION OF MY WORK</p>
            <h2>Selected projects<span>.</span></h2>
          </div>
          <span className="project-count">2024 — 2026 PROJECTS</span>
        </div>

        <div className="project-grid">
          {projects.map((project) => (
            <Link
  to={`/projects/${project.slug}`}
  className="project-card"
  key={project.number}
>
             <div className="project-image">
  <img src={project.image} alt={`${project.name} project`} />
  <span>{project.number}</span>
</div>
              <div className="project-info">
                <div>
                  <h3>{project.name}</h3>
                  <p>{project.type}</p>
                </div>
                <ArrowUpRight size={20} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="about-section" id="about">
  <div className="about-content">
    <div className="about-text">
      <p className="eyebrow">A LITTLE ABOUT ENIOLUWA ABE</p>

      <h2>
        Designing with purpose.
        <br />
        Creating with <span>intention.</span>
      </h2>

      <p className="about-copy">
  I'm a graphic designer passionate about turning ideas into
  meaningful visual experiences. I enjoy exploring creative
  concepts, experimenting with design and crafting visuals
  that communicate stories, capture attention and leave a
  lasting impression.
</p>
<div className="about-profile">
  <div className="about-profile-item">
    <span>ROLE</span>
    <p>Graphic Designer</p>
  </div>

  <div className="about-profile-item">
    <span>SPECIALTY</span>
    <p>Visual Identity & Creative Design</p>
  </div>

  <div className="about-profile-item">
    <span>APPROACH</span>
    <p>Concept-driven Visual Storytelling</p>
  </div>
</div>
    </div>

    <div className="about-portrait">
  <img
    src="/images/about/enioluwa-portrait.png"
    alt="Enioluwa, founder of Enix Design"
  />
</div>
  </div>
</section>

<section
  ref={servicesRef}
  className={`services-section ${servicesVisible ? "is-visible" : ""}`}
  id="services"
>
  <div className="services-heading">
    <p className="eyebrow">WHAT I DO</p>
    <h2>Services & <span>Expertise.</span></h2>
    <p>
      Creative solutions designed to help brands communicate,
      connect and stand out.
    </p>
  </div>

  <div className="services-grid">
    <div className="service-item">
      <span>01</span>
      <h3>Brand Identity Design</h3>
      <p>Building distinctive visual identities that give brands a recognisable presence.</p>
    </div>

    <div className="service-item">
      <span>02</span>
      <h3>Flyer & Poster Design</h3>
      <p>Creating compelling visuals for events, campaigns and promotions.</p>
    </div>

    <div className="service-item">
      <span>03</span>
      <h3>Social Media Design</h3>
      <p>Designing engaging visual content for digital platforms.</p>
    </div>

    <div className="service-item">
      <span>04</span>
      <h3>Presentation Design</h3>
      <p>Transforming ideas into polished and visually engaging presentations.</p>
    </div>
  </div>
</section>

      <section
  ref={contactRef}
  className={`contact-section ${contactVisible ? "is-visible" : ""}`}
  id="contact"
>
        <p className="eyebrow">HAVE A PROJECT IN MIND?</p>
        <h2>Let's create<br />something <span>remarkable.</span></h2>
        <a href="mailto:enixdesign1210@gmail.com" className="contact-link">
          GET IN TOUCH <ArrowUpRight size={18} />
        </a>
      </section>

      <footer>
       
  <div className="footer-main">
  <a href="#" className="logo">
    <img
      src="/images/brand/svg.svg"
      alt="Enix Design"
      className="brand-logo"
    />
  </a>

  <div className="footer-intro">
    <p className="footer-kicker">INDEPENDENT CREATIVE DESIGNER</p>
    <p className="footer-statement">
      I turn ideas into visual experiences that connect,
      communicate and leave a lasting impression.
    </p>
  </div>

  <div className="footer-socials">
    <a
  className="footer-social-link"
  href="https://www.instagram.com/enioluwaabe_official"
  target="_blank"
  rel="noopener noreferrer"
>
  Instagram ↗
</a>

<a
  className="footer-social-link"
  href="https://youtube.com/@enixdesignofficial"
  target="_blank"
  rel="noopener noreferrer"
>
  YouTube ↗
</a>

<a
  className="footer-social-link"
  href="https://www.tiktok.com/@enixdesign"
  target="_blank"
  rel="noopener noreferrer"
>
  TikTok ↗
</a>
  </div>
</div>

<div className="footer-bottom">
  <p>© 2026 ENIX DESIGN. ALL RIGHTS RESERVED.</p>
  <p>DESIGNED WITH INTENTION.</p>
</div>
      </footer>
      
    </main>
  );
}

export default App;
