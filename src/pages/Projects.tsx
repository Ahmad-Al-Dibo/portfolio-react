import { Link } from "react-router-dom";
import Brush, { Label } from "../components/Brush";
import { useContent } from "../context/ContentContext";

/** Projecten-overzicht — alle projecten als kaarten met link naar detailpagina. */
export default function Projects() {
  const { content } = useContent();

  return (
    <section className="section page-hero">
      <div className="container">
        <Label>Portfolio</Label>
        <h1 className="section-title">
          Alle <Brush>projecten.</Brush>
        </h1>
        <p className="section-intro">
          Van Android-apps tot AI-tools — klik een project open voor de details.
        </p>

        <div className="cards-grid">
          {content.projects.map((p) => (
            <Link className="card link-card" to={`/projecten/${p.slug}`} key={p.slug}>
              <div className="app-top">
                <div className="app-icon">{p.icon}</div>
                <span className="tag">{p.status}</span>
              </div>
              <span className="row-kicker">{p.kicker}</span>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <div className="chips">
                {p.tech.map((t) => (
                  <span className="chip" key={t}>{t}</span>
                ))}
              </div>
              <span className="link-arrow">Bekijk project →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
