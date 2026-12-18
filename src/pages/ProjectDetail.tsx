import { Link, useParams } from "react-router-dom";
import Brush, { Label } from "../components/Brush";
import { useContent } from "../context/ContentContext";
import NotFound from "./NotFound";

/** Detailpagina per project, bereikbaar via /projecten/:slug */
export default function ProjectDetail() {
  const { slug } = useParams();
  const { content, t } = useContent();
  const project = content.projects.find((p) => p.slug === slug);

  if (!project) return <NotFound />;

  return (
    <section className="section page-hero">
      <div className="container narrow">
        <Link to="/projecten" className="back-link">{t.projects.all}</Link>

        <Label>{project.kicker}</Label>
        <h1 className="section-title">
          {project.icon} <Brush>{project.title}</Brush>
        </h1>

        <div className="detail-meta">
          <span className="tag">{project.status}</span>
          <div className="chips">
            {project.tech.map((tech) => (
              <span className="chip" key={tech}>{tech}</span>
            ))}
          </div>
        </div>

        <p className="detail-lead">{project.longDescription}</p>

        {project.highlights.length > 0 && (
          <div className="card detail-highlights">
            <h3>{t.projects.highlight}</h3>
            <ul className="card-meta">
              {project.highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="hero-actions">
          {project.url !== "#" && (
            <a className="btn btn-yellow" href={project.url} target="_blank" rel="noopener noreferrer">
              {t.projects.visit}
            </a>
          )}
          <a className="btn btn-white" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
            {t.projects.viewCode}
          </a>
        </div>
      </div>
    </section>
  );
}
