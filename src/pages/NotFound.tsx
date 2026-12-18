import { Link } from "react-router-dom";
import { useContent } from "../context/ContentContext";

export default function NotFound() {
  const { t } = useContent();

  return (
    <section className="section page-hero">
      <div className="container narrow" style={{ textAlign: "center" }}>
        <p className="label" style={{ justifyContent: "center" }}>
          <span className="label-box" aria-hidden="true" /> {t.notFound.kicker}
        </p>
        <h1 className="section-title">{t.notFound.title}</h1>
        <p className="section-intro" style={{ marginInline: "auto" }}>
          {t.notFound.intro}
        </p>
        <Link to="/" className="btn btn-yellow">{t.notFound.back}</Link>
      </div>
    </section>
  );
}
