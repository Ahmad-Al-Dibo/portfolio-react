import { Link } from "react-router-dom";
import Brush, { Label } from "../components/Brush";
import { useContent } from "../context/ContentContext";

/**
 * Home — de volledige one-page site: hero, stack, diensten, apps,
 * websites, GitHub en contact. Alle inhoud komt uit de ContentContext
 * (site.json + eventuele dashboard-wijzigingen).
 */
export default function Home() {
  const { content } = useContent();
  const { profile, stats, stack, services, apps, websites, github, contact } = content;

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="hero" id="top">
        <div className="container hero-grid">
          <div className="hero-copy">
            <Label>{profile.kicker}</Label>

            <h1 className="hero-title">
              Hey, ik ben <Brush>{profile.name.split(" ")[0]}.</Brush>
            </h1>

            <p className="hero-sub" dangerouslySetInnerHTML={{ __html: profile.intro }} />

            <div className="hero-actions">
              <a href="#apps" className="btn btn-yellow">📦 Download mijn apps →</a>
              <a href="#websites" className="btn btn-white">🌐 Bekijk websites</a>
            </div>

            <div className="hero-stats">
              {stats.map((s, i) => (
                <div className="stat" key={i}>
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-visual">
            <div className="avatar">
              <img
                className="avatar-photo"
                src={`${import.meta.env.BASE_URL}assets/profielfoto.jpg`}
                alt={profile.name}
                width={640}
                height={640}
              />
              <svg className="sparks" viewBox="0 0 120 120" aria-hidden="true">
                <path d="M78 14 L96 4 M84 26 L104 22 M92 38 L110 38" />
                <path d="M20 96 L10 108 M32 104 L26 116" />
              </svg>
            </div>
            <div className="float-badge float-badge-1">📱 Android · APK</div>
            <div className="float-badge float-badge-2">🖥️ Windows · EXE</div>
            <div className="float-badge float-badge-3">🤖 Local AI</div>
          </div>
        </div>
      </section>

      {/* ================= STACK BAND ================= */}
      <section className="band">
        <div className="container">
          <Label invert>Mijn stack</Label>
          <h2 className="band-title">Ik bouw met bewezen tools.</h2>
          <div className="stack-grid">
            {stack.map((t) => (
              <span className="stack-chip" key={t}>{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ================= DIENSTEN ================= */}
      <section className="section" id="diensten">
        <div className="container">
          <Label>Wat ik bied</Label>
          <h2 className="section-title">
            Diensten met een <Brush>duidelijk resultaat.</Brush>
          </h2>
          <p className="section-intro">Prijzen in overleg, per project. Altijd met tests en documentatie.</p>

          <div className="cards-grid">
            {services.map((s) => (
              <article className="card" key={s.id}>
                <div className="card-num">{String(services.indexOf(s) + 1).padStart(2, "0")}</div>
                <h3>{s.icon} {s.title}</h3>
                <p>{s.description}</p>
                <ul className="card-meta">
                  {s.points.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= APPS ================= */}
      <section className="section section-alt" id="apps">
        <div className="container">
          <Label>Downloads</Label>
          <h2 className="section-title">
            Apps die je <Brush>nu kunt downloaden.</Brush>
          </h2>
          <p className="section-intro">Eigen gemaakte apps — direct te downloaden, geen winkel nodig.</p>

          <div className="cards-grid apps-grid">
            {apps.map((a) => (
              <article className="card app-card" key={a.id}>
                <div className="app-top">
                  <div className="app-icon">{a.icon}</div>
                  <span className="tag">{a.platform}</span>
                </div>
                <h3>{a.name}</h3>
                <p>{a.description}</p>
                <div className="app-meta">
                  <span>{a.version}</span>
                  <span>{a.size}</span>
                  <span>{a.os}</span>
                </div>
                {a.available && a.downloadUrl ? (
                  <a className="btn btn-yellow btn-block" href={a.downloadUrl} download>
                    ⬇️ Download
                  </a>
                ) : (
                  <span className="btn btn-disabled btn-block" aria-disabled="true">
                    ⏳ Binnenkort beschikbaar
                  </span>
                )}
              </article>
            ))}
          </div>

          <p className="download-note">
            💡 <strong>Tips:</strong> APK installeer je door op Android
            <em> "Installatie van onbekende bronnen"</em> toe te staan. Exe-installers draaien
            normaal met een dubbele klik.
          </p>
        </div>
      </section>

      {/* ================= WEBSITES ================= */}
      <section className="section" id="websites">
        <div className="container">
          <Label>Bekijk mijn werk</Label>
          <h2 className="section-title">Websites &amp; projecten</h2>
          <p className="section-intro">
            Online te bezoeken — of bekijk{" "}
            <Link to="/projecten" className="inline-link">alle projecten met details →</Link>
          </p>

          <div className="rows">
            {websites.map((w) => (
              <a className="row-card" key={w.id} href={w.url} target="_blank" rel="noopener noreferrer">
                <div className="row-tile">{w.icon}</div>
                <div className="row-body">
                  <span className="row-kicker">{w.kicker}</span>
                  <h3>{w.title}</h3>
                  <p>{w.description}</p>
                </div>
                <span className="row-arrow">→</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ================= BLOG ================= */}
      <section className="section section-alt" id="blog">
        <div className="container">
          <Label>Schrijven</Label>
          <h2 className="section-title">
            <Brush>Recent geschreven.</Brush>
          </h2>
          <p className="section-intro">
            Notities over wat ik bouw en leer —{" "}
            <Link to="/blog" className="inline-link">bekijk alle artikelen →</Link>
          </p>

          <div className="cards-grid">
            {content.blog.slice(0, 3).map((p) => (
              <Link className="card link-card" to={`/blog/${p.slug}`} key={p.slug}>
                <div className="app-top">
                  <span className="row-kicker">
                    {new Date(p.date + "T00:00:00").toLocaleDateString("nl-NL", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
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

      {/* ================= GITHUB ================= */}
      <section className="band band-github" id="github">
        <div className="container">
          <Label invert>Open source</Label>
          <h2 className="band-title">
            Bekijk de <Brush>code op GitHub.</Brush>
          </h2>

          <div className="github-cta">
            <div className="github-profile">
              <div className="github-avatar">
                <img
                  src={`${import.meta.env.BASE_URL}assets/profielfoto.jpg`}
                  alt={profile.name}
                />
              </div>
              <div>
                <strong>{profile.name}</strong>
                <span className="github-handle">@{profile.githubUsername}</span>
              </div>
            </div>
            <a className="btn btn-yellow" href={github.profileUrl} target="_blank" rel="noopener noreferrer">
              🔀 Open GitHub-profiel →
            </a>
          </div>

          <div className="repos-grid">
            {github.repos.map((r) => (
              <a className="repo-card" key={r.id} href={r.url} target="_blank" rel="noopener noreferrer">
                <div className="repo-top">
                  <span>{r.icon} {r.name}</span>
                  <span className="lang-dot" style={{ "--dot": r.color } as React.CSSProperties} />
                </div>
                <p>{r.description}</p>
                <div className="repo-meta">
                  <span>⭐ {r.stars}</span>
                  <span>🍴 {r.forks}</span>
                  <span>{r.lang}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CONTACT ================= */}
      <section className="section" id="contact">
        <div className="container contact-wrap">
          <Label>Contact</Label>
          <h2 className="section-title">
            Een idee? <Brush>Laten we praten.</Brush>
          </h2>
          <p className="section-intro">{contact.intro}</p>

          <div className="contact-actions">
            <a className="btn btn-yellow" href={`mailto:${profile.email}`}>
              ✉️ Stuur een e-mail →
            </a>
            <a className="btn btn-white" href={`mailto:${profile.email}`}>
              📋 {profile.email}
            </a>
          </div>

          <div className="social-row">
            {contact.socials.map((s) => (
              <a className="social-link" key={s.id} href={s.url} target="_blank" rel="noopener noreferrer">
                {s.label} ↗
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
