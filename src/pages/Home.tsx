import { Link } from "react-router-dom";
import Brush, { Label } from "../components/Brush";
import { useContent } from "../context/ContentContext";

/**
 * Home — de volledige one-page site: hero, stack, diensten, apps,
 * websites, blog, GitHub en contact. Alle inhoud komt uit de ContentContext
 * (site.{taal}.json + eventuele dashboard-wijzigingen).
 */
export default function Home() {
  const { content, t } = useContent();
  const { profile, stats, stack, services, apps, websites, github, contact } = content;
  const fmt = (iso: string) =>
    new Date(iso + "T00:00:00").toLocaleDateString(t.dateLocale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="hero" id="top">
        <div className="container hero-grid">
          <div className="hero-copy">
            <Label>{profile.kicker}</Label>

            <h1 className="hero-title">
              {t.hero.greeting} <Brush>{profile.name.split(" ")[0]}.</Brush>
            </h1>

            <p className="hero-sub" dangerouslySetInnerHTML={{ __html: profile.intro }} />

            <div className="hero-actions">
              <a href="#apps" className="btn btn-yellow">{t.hero.downloadApps}</a>
              <a href="#websites" className="btn btn-white">{t.hero.viewWebsites}</a>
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
          <Label invert>{t.stack.label}</Label>
          <h2 className="band-title">{t.stack.title}</h2>
          <div className="stack-grid">
            {stack.map((s) => (
              <span className="stack-chip" key={s}>{s}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ================= DIENSTEN ================= */}
      <section className="section" id="diensten">
        <div className="container">
          <Label>{t.services.label}</Label>
          <h2 className="section-title">
            {t.services.title1} <Brush>{t.services.title2}</Brush>
          </h2>
          <p className="section-intro">{t.services.intro}</p>

          <div className="cards-grid">
            {services.map((s, i) => (
              <article className="card" key={s.id}>
                <div className="card-num">{String(i + 1).padStart(2, "0")}</div>
                <h3>{s.icon} {s.title}</h3>
                <p>{s.description}</p>
                <ul className="card-meta">
                  {s.points.map((p, j) => (
                    <li key={j}>{p}</li>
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
          <Label>{t.apps.label}</Label>
          <h2 className="section-title">
            {t.apps.title1} <Brush>{t.apps.title2}</Brush>
          </h2>
          <p className="section-intro">{t.apps.intro}</p>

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
                    {t.apps.download}
                  </a>
                ) : (
                  <span className="btn btn-disabled btn-block" aria-disabled="true">
                    {t.apps.soon}
                  </span>
                )}
              </article>
            ))}
          </div>

          <p className="download-note">
            {t.apps.note} <strong></strong> {t.apps.note1}
            <em> {t.apps.note2}</em>
          </p>
        </div>
      </section>

      {/* ================= WEBSITES ================= */}
      <section className="section" id="websites">
        <div className="container">
          <Label>{t.websites.label}</Label>
          <h2 className="section-title">{t.websites.title}</h2>
          <p className="section-intro">
            {t.websites.intro1}
            <Link to="/projecten" className="inline-link">{t.websites.intro2}</Link>
          </p>

          <div className="rows">
            {websites.map((w) => {
              const hasUrl = Boolean(w.url) && w.url !== "#";
              const inner = (
                <>
                  <div className="row-tile">{w.icon}</div>
                  <div className="row-body">
                    <span className="row-kicker">{w.kicker}</span>
                    <h3>{w.title}</h3>
                    <p>{w.description}</p>
                  </div>
                  <span className="row-arrow">{hasUrl ? "→" : t.websites.soon}</span>
                </>
              );
              return hasUrl ? (
                <a
                  className="row-card"
                  key={w.id}
                  href={w.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {inner}
                </a>
              ) : (
                <div className="row-card row-card-off" key={w.id}>
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= BLOG ================= */}
      <section className="section section-alt" id="blog">
        <div className="container">
          <Label>{t.blogSection.label}</Label>
          <h2 className="section-title">
            <Brush>{t.blogSection.title}</Brush>
          </h2>
          <p className="section-intro">
            {t.blogSection.intro1}
            <Link to="/blog" className="inline-link">{t.blogSection.intro2}</Link>
          </p>

          <div className="cards-grid">
            {content.blog.slice(0, 3).map((p) => (
              <Link className="card link-card" to={`/blog/${p.slug}`} key={p.slug}>
                <div className="app-top">
                  <span className="row-kicker">{fmt(p.date)}</span>
                  <span className="tag">{p.tag}</span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.excerpt}</p>
                <span className="link-arrow">{t.blogSection.readMore}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= GITHUB ================= */}
      <section className="band band-github" id="github">
        <div className="container">
          <Label invert>{t.github.label}</Label>
          <h2 className="band-title">
            {t.github.title1} <Brush>{t.github.title2}</Brush>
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
              {t.github.openProfile}
            </a>
          </div>

          <div className="repos-grid">
            {github.repos.map((r) => {
              const inner = (
                <>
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
                </>
              );
              return r.url ? (
                <a className="repo-card" key={r.id} href={r.url} target="_blank" rel="noopener noreferrer">
                  {inner}
                </a>
              ) : (
                <div className="repo-card repo-card-off" key={r.id}>
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= CONTACT ================= */}
      <section className="section" id="contact">
        <div className="container contact-wrap">
          <Label>{t.contact.label}</Label>
          <h2 className="section-title">
            {t.contact.title1} <Brush>{t.contact.title2}</Brush>
          </h2>
          <p className="section-intro">{contact.intro}</p>

          <div className="contact-actions">
            <a className="btn btn-yellow" href={`mailto:${profile.email}`}>
              {t.contact.mail}
            </a>
            <a className="btn btn-white" href={`mailto:${profile.email}`}>
              {t.contact.copyMail} {profile.email}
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
