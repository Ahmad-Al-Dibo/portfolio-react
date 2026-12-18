import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="section page-hero">
      <div className="container narrow" style={{ textAlign: "center" }}>
        <p className="label" style={{ justifyContent: "center" }}>
          <span className="label-box" aria-hidden="true" /> 404
        </p>
        <h1 className="section-title">Pagina niet gevonden</h1>
        <p className="section-intro" style={{ marginInline: "auto" }}>
          Deze pagina bestaat niet (meer).
        </p>
        <Link to="/" className="btn btn-yellow">← Terug naar home</Link>
      </div>
    </section>
  );
}
