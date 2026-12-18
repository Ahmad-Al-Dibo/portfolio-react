import { Link, useParams } from "react-router-dom";
import Brush, { Label } from "../components/Brush";
import { useContent } from "../context/ContentContext";
import NotFound from "./NotFound";

/** Blogartikel, bereikbaar via /blog/:slug */
export default function BlogPost() {
  const { slug } = useParams();
  const { content, t } = useContent();
  const post = content.blog.find((p) => p.slug === slug);

  if (!post) return <NotFound />;

  // Content = paragrafen gescheiden door een lege regel
  const paragraphs = post.content.split(/\n\s*\n/).filter((s) => s.trim());
  const fmt = new Date(post.date + "T00:00:00").toLocaleDateString(t.dateLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <article className="section page-hero">
      <div className="container narrow">
        <Link to="/blog" className="back-link">{t.blog.all}</Link>

        <Label>{post.tag} · {fmt}</Label>
        <h1 className="section-title">
          <Brush>{post.title}</Brush>
        </h1>

        <div className="blog-body">
          {paragraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className="blog-foot">
          <Link to="/blog" className="btn btn-white">{t.blog.more}</Link>
          <Link to="/" className="btn btn-yellow">{t.blog.home}</Link>
        </div>
      </div>
    </article>
  );
}
