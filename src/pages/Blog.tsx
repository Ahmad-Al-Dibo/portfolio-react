import { Link } from "react-router-dom";
import Brush, { Label } from "../components/Brush";
import { useContent } from "../context/ContentContext";

const formatDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** Blog-overzicht — alle artikelen als kaarten met link naar detailpagina. */
export default function Blog() {
  const { content } = useContent();
  const posts = [...content.blog].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="section page-hero">
      <div className="container">
        <Label>Schrijven</Label>
        <h1 className="section-title">
          <Brush>Blog.</Brush>
        </h1>
        <p className="section-intro">
          Notities over wat ik bouw, leer en uitprobeer.
        </p>

        <div className="cards-grid">
          {posts.map((p) => (
            <Link className="card link-card" to={`/blog/${p.slug}`} key={p.slug}>
              <div className="app-top">
                <span className="row-kicker">{formatDate(p.date)}</span>
                <span className="tag">{p.tag}</span>
              </div>
              <h3>{p.title}</h3>
              <p>{p.excerpt}</p>
              <span className="link-arrow">Lees verder →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
