import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useContent } from "../context/ContentContext";

const THEME_KEY = "portfolio-react-theme";

/**
 * Sectie-link die op elke pagina werkt: als we al op home zijn scrollt hij
 * naar het anker, anders navigeert hij eerst naar home en scrollt daarna.
 */
function SectionLink({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const go = (e: React.MouseEvent) => {
    e.preventDefault();
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    if (pathname === "/") {
      scroll();
    } else {
      navigate("/");
      window.setTimeout(scroll, 150);
    }
  };

  return (
    <a href={`#${id}`} className={className} onClick={go}>
      {children}
    </a>
  );
}

/**
 * SiteLayout — header + footer voor de publieke site.
 * Bewaart thema (donker/licht) én taal (nl/en) in localStorage.
 */
export default function SiteLayout() {
  const { content, hasOverrides, lang, setLang, t } = useContent();
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Thema herstellen bij laden
  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(saved === "dark" || saved === "light" ? saved : prefersDark ? "dark" : "light");
  }, []);

  // Pas thema toe op <html>
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Sluit mobiel menu bij paginawissel
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem(THEME_KEY, next);
  };

  return (
    <div className="site">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="logo">
            AD<span className="logo-dot">.</span>
          </Link>

          <nav className={`main-nav ${menuOpen ? "open" : ""}`} aria-label="Hoofdnavigatie">
            <NavLink to="/" end>{t.nav.home}</NavLink>
            <NavLink to="/projecten">{t.nav.projects}</NavLink>
            <NavLink to="/blog">{t.nav.blog}</NavLink>
            <SectionLink id="diensten">{t.nav.services}</SectionLink>
            <SectionLink id="apps">{t.nav.apps}</SectionLink>
            <SectionLink id="github">{t.nav.github}</SectionLink>
            <SectionLink id="contact" className="nav-cta">{t.nav.contact}</SectionLink>
          </nav>

          <div className="header-actions">
            <button
              className="brutal-btn icon-btn lang-btn"
              onClick={() => setLang(lang === "nl" ? "en" : "nl")}
              aria-label={lang === "nl" ? "Switch to English" : "Overschakelen naar Nederlands"}
              title={lang === "nl" ? "English" : "Nederlands"}
            >
              {lang === "nl" ? "EN" : "NL"}
            </button>
            <button
              className="brutal-btn icon-btn"
              onClick={toggleTheme}
              aria-label="Thema wisselen (donker/licht)"
              title="Thema wisselen"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
            <button
              className="brutal-btn icon-btn menu-btn"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Menu openen"
              aria-expanded={menuOpen}
            >
              ☰
            </button>
          </div>
        </div>
      </header>

      {hasOverrides && (
        <div className="owner-banner">
          ⚠️ {t.ownerBanner}
          <Link to="/dashboard">{t.ownerBannerLink}</Link>
        </div>
      )}

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>
            © {new Date().getFullYear()} {content.profile.name} — {t.footer.built}
          </p>
          <div className="footer-links">
            <Link to="/dashboard">{t.footer.dashboard}</Link>
            <a href="#top">{t.footer.top}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
