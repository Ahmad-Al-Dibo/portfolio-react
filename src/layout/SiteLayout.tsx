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
 * Bewaart het thema (donker/licht) in localStorage.
 */
export default function SiteLayout() {
  const { content, hasOverrides } = useContent();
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
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/projecten">Projecten</NavLink>
            <NavLink to="/blog">Blog</NavLink>
            <SectionLink id="diensten">Diensten</SectionLink>
            <SectionLink id="apps">Apps</SectionLink>
            <SectionLink id="github">GitHub</SectionLink>
            <SectionLink id="contact" className="nav-cta">Contact →</SectionLink>
          </nav>

          <div className="header-actions">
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
          ⚠️ Jouw niet-gepubliceerde wijzigingen zijn actief in deze browser.
          <Link to="/dashboard">Beheer in dashboard →</Link>
        </div>
      )}

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>
            © {new Date().getFullYear()} {content.profile.name} — gebouwd met React + Vite.
          </p>
          <div className="footer-links">
            <Link to="/dashboard">Dashboard</Link>
            <a href="#top">↑ Omhoog</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
