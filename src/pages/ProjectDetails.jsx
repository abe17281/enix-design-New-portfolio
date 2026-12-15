import { Link, useLocation, Navigate } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import projects from "../data/projects";
function ProjectDetails() {
  const location = useLocation();
const slug = location.pathname.split("/").filter(Boolean).pop();

  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="project-details-page">
      <nav className="navbar">
        <Link to="/" className="logo">
          <img
            src="/images/brand/svg.svg"
            alt="Enix Design"
            className="brand-logo"
          />
        </Link>

        <Link to="/" className="back-home">
          <ArrowLeft size={17} /> Back to home
        </Link>
      </nav>

     <section className="project-details">
  <div className="project-heading">
    <p className="project-eyebrow">
      SELECTED WORK <span>/</span> {project.number}
    </p>

    <h1>{project.name}</h1>

    <div className="project-heading-bottom">
      <p className="project-category">{project.type}</p>
      <span className="project-heading-line"></span>
    </div>

    <div className="project-introduction">
  <span className="section-label">PROJECT INTRODUCTION</span>
  <p>{project.description}</p>
</div>

{project.creativeDirection && (
  <div className="creative-direction">
    <span className="section-label">THE CREATIVE APPROACH</span>
    <h2>Creative Direction</h2>
    <p>{project.creativeDirection}</p>
  </div>
)}
  </div>
        {project.role && (
  <div className="project-information">
    <div className="project-info-item">
      <span>MY ROLE</span>
      <p>{project.role}</p>
    </div>

    <div className="project-info-item">
      <span>SERVICES</span>
      <p>{project.services}</p>
    </div>

    <div className="project-info-item project-deliverables">
      <span>DELIVERABLES</span>
      <ul>
        {project.deliverables?.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  </div>
)}
        {project.gallery && (
  <div className="project-gallery">
    {project.gallery.map((image, index) => (
      <div className="gallery-image" key={image}>
        <img
          src={image}
          alt={`${project.name} design ${index + 1}`}
          loading="lazy"
        />
      </div>
    ))}
  </div>
)}
{!project.gallery && project.slug !== "enix-rebranding" && (
  <div className="project-feature-image">
    <img src={project.image} alt={`${project.name} featured design`} />
  </div>
)}
        
         <a href="mailto:enixdesign1210@gmail.com" className="project-cta">
            START A PROJECT <ArrowUpRight size={17} />
          </a>
        
      </section>

      <footer>
        <Link to="/" className="logo">
          <img
            src="/images/brand/svg.svg"
            alt="Enix Design"
            className="brand-logo"
          />
        </Link>
        <p>© 2026 ENIX DESIGN. ALL RIGHTS RESERVED.</p>
        <p>DESIGNED WITH INTENTION.</p>
      </footer>
    </main>
  );
}

export default ProjectDetails;