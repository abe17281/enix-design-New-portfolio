import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

function Growthroom() {
  return (
    <main className="project-detail-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={18} />
        Back to Home
      </Link>

      <p className="eyebrow">BRAND IDENTITY & DESIGN</p>

      <h1>Growthroom</h1>

      <p>
        A creative brand identity and visual design project focused on
        building a distinctive and engaging visual presence.
      </p>

      <img
        src="/images/projects/growthroom/GROWTHROOM PROJECT 1.png"
        alt="Growthroom brand design"
        className="detail-hero-image"
      />
    </main>
  );
}

export default Growthroom;