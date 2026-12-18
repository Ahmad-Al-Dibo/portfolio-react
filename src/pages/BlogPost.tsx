import { Link, useParams } from "react-router-dom";
import Brush, { Label } from "../components/Brush";
import { useContent } from "../context/ContentContext";
import NotFound from "./NotFound";

const formatDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** Blogartikel, bereikbaar via /blog/:slug */
export default function BlogPost() {
  const { slug } = useParams();
  const { content } = useContent();
  const post = content.blog.find((p) => p.slug === slug);

  if (!post) return <NotFound />;

  // Content = paragrafen gescheiden door een lege regel
  const paragraphs = post.content.split(/\n\s*\n/).filter((s) => s.trim());

  return (
    <article className="section page-hero">
      <div className="container narrow">
        <Link to="/blog" className="back-link">← Alle artikelen</Link>

        <Label>{post.tag} · {formatDate(post.date)}</Label>
        <h1 className="section-title">
          <Brush>{post.title}</Brush>
        </h1>

        <div className="blog-body">
          {paragraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className="blog-foot">
          <Link to="/blog" className="btn btn-white">← Meer artikelen</Link>
          <Link to="/" className="btn btn-yellow">🏠 Naar home</Link>
        </div>
      </div>
    </article>
  );
}
