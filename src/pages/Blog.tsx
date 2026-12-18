import { Link } from "react-router-dom";
import Brush, { Label } from "../components/Brush";
import { useContent } from "../context/ContentContext";

/** Blog-overzicht — alle artikelen als kaarten met link naar detailpagina. */
export default function Blog() {
  const { content, t } = useContent();
  const posts = [...content.blog].sort((a, b) => b.date.localeCompare(a.date));
  const fmt = (iso: string) =>
    new Date(iso + "T00:00:00").toLocaleDateString(t.dateLocale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <section className="section page-hero">
      <div className="container">
        <Label>{t.blog.label}</Label>
        <h1 className="section-title">
          <Brush>{t.blog.title}</Brush>
        </h1>
        <p className="section-intro">{t.blog.intro}</p>

        <div className="cards-grid">
          {posts.map((p) => (
            <Link className="card link-card" to={`/blog/${p.slug}`} key={p.slug}>
              <div className="app-top">
                <span className="row-kicker">{fmt(p.date)}</span>
                <span className="tag">{p.tag}</span>
              </div>
              <h3>{p.title}</h3>
              <p>{p.excerpt}</p>
              <span className="link-arrow">{t.blog.read}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
