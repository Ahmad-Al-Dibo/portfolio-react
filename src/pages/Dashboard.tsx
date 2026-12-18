import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useContent, type SiteContent } from "../context/ContentContext";
import "../styles/dashboard.css";

/**
 * Dashboard — los contentbeheer voor de portfolio-site.
 *
 * Wijzigingen worden direct in localStorage opgeslagen (alleen in jouw
 * browser). Klik op "Exporteer site.json" om het bestand te downloaden;
 * vervang daarmee src/content/site.json en push → publicatie voor iedereen.
 *
 * ⚠️ Dit is een client-side eigenaarscode (cosmetisch). Voor echte
 * beveiliging is een server nodig.
 */

const OWNER_CODE = "admin"; // ← pas dit aan naar je eigen code
const TABS = [
  "Profiel",
  "Stats & Stack",
  "Diensten",
  "Apps",
  "Websites",
  "GitHub",
  "Projecten",
  "Blog",
  "Contact",
] as const;
type Tab = (typeof TABS)[number];

type FieldDef = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "lines" | "number" | "checkbox" | "color";
  span?: boolean;
};

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);

/* ------------------------------------------------------------------ */
/*  Veld-component (config-gedreven, werkt voor alle secties)          */
/* ------------------------------------------------------------------ */
function Field({
  def,
  value,
  onChange,
}: {
  def: FieldDef;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const id = `f-${def.key}`;

  if (def.type === "checkbox") {
    return (
      <label className="field field-check" htmlFor={id}>
        <input
          id={id}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span>{def.label}</span>
      </label>
    );
  }

  if (def.type === "textarea") {
    return (
      <label className={`field ${def.span ? "span-2" : ""}`} htmlFor={id}>
        <span>{def.label}</span>
        <textarea
          id={id}
          rows={3}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    );
  }

  if (def.type === "lines") {
    const lines = Array.isArray(value) ? (value as string[]) : [];
    return (
      <label className={`field ${def.span ? "span-2" : ""}`} htmlFor={id}>
        <span>{def.label} <em>(één per regel)</em></span>
        <textarea
          id={id}
          rows={3}
          value={lines.join("\n")}
          onChange={(e) =>
            onChange(
              e.target.value
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean),
            )
          }
        />
      </label>
    );
  }

  return (
    <label className={`field ${def.span ? "span-2" : ""}`} htmlFor={id}>
      <span>{def.label}</span>
      <input
        id={id}
        type={def.type === "number" ? "number" : "text"}
        value={def.type === "number" ? Number(value ?? 0) : String(value ?? "")}
        onChange={(e) =>
          onChange(def.type === "number" ? Number(e.target.value) : e.target.value)
        }
      />
    </label>
  );
}

/* ------------------------------------------------------------------ */
/*  Lijst-editor: velden per item + toevoegen/verwijderen              */
/* ------------------------------------------------------------------ */
type Item = Record<string, unknown>;

function ListEditor<T extends Item>({
  items,
  fields,
  makeBlank,
  onChange,
  addLabel,
}: {
  items: T[];
  fields: FieldDef[];
  makeBlank: () => T;
  onChange: (next: T[]) => void;
  addLabel: string;
}) {
  const patch = (index: number, key: string, value: unknown) => {
    const next = items.map((it, i) => (i === index ? { ...it, [key]: value } : it));
    onChange(next);
  };

  return (
    <div className="list-editor">
      {items.map((item, i) => (
        <fieldset className="item-card" key={(item.id as string) ?? i}>
          <legend>#{i + 1}</legend>
          <button
            type="button"
            className="btn-mini danger"
            onClick={() => onChange(items.filter((_, j) => j !== i))}
            aria-label={`Verwijder item ${i + 1}`}
          >
            ✕ Verwijderen
          </button>
          <div className="field-grid">
            {fields.map((def) => (
              <Field
                key={def.key}
                def={def}
                value={item[def.key]}
                onChange={(v) => patch(i, def.key, v)}
              />
            ))}
          </div>
        </fieldset>
      ))}
      <button type="button" className="btn btn-white" onClick={() => onChange([...items, makeBlank()])}>
        ＋ {addLabel}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Velden-config per sectie                                           */
/* ------------------------------------------------------------------ */
const SERVICE_FIELDS: FieldDef[] = [
  { key: "icon", label: "Icon (emoji)" },
  { key: "title", label: "Titel" },
  { key: "description", label: "Beschrijving", type: "textarea", span: true },
  { key: "points", label: "Punten", type: "lines", span: true },
];

const APP_FIELDS: FieldDef[] = [
  { key: "icon", label: "Icon (emoji)" },
  { key: "name", label: "Naam" },
  { key: "platform", label: "Platform" },
  { key: "version", label: "Versie" },
  { key: "size", label: "Grootte" },
  { key: "os", label: "OS" },
  { key: "description", label: "Beschrijving", type: "textarea", span: true },
  { key: "downloadUrl", label: "Download-URL", span: true },
  { key: "available", label: "Beschikbaar om te downloaden", type: "checkbox" },
];

const WEBSITE_FIELDS: FieldDef[] = [
  { key: "icon", label: "Icon (emoji)" },
  { key: "kicker", label: "Kicker (bijv. Project 01 · Webapp)" },
  { key: "title", label: "Titel" },
  { key: "url", label: "URL" },
  { key: "description", label: "Beschrijving", type: "textarea", span: true },
];

const REPO_FIELDS: FieldDef[] = [
  { key: "icon", label: "Icon (emoji)" },
  { key: "name", label: "Repo-naam" },
  { key: "lang", label: "Taal" },
  { key: "stars", label: "Stars", type: "number" },
  { key: "forks", label: "Forks", type: "number" },
  { key: "color", label: "Taal-kleur", type: "color" },
  { key: "url", label: "URL", span: true },
  { key: "description", label: "Beschrijving", type: "textarea", span: true },
];

const PROJECT_FIELDS: FieldDef[] = [
  { key: "slug", label: "Slug (url-vriendelijk, bv. mijn-app)" },
  { key: "icon", label: "Icon (emoji)" },
  { key: "kicker", label: "Kicker (bijv. Android · Kotlin)" },
  { key: "status", label: "Status (bv. Actief)" },
  { key: "title", label: "Titel" },
  { key: "url", label: "Website-URL (# als leeg)" },
  { key: "githubUrl", label: "GitHub-URL" },
  { key: "description", label: "Korte beschrijving", type: "textarea", span: true },
  { key: "longDescription", label: "Lange beschrijving", type: "textarea", span: true },
  { key: "tech", label: "Technologieën", type: "lines", span: true },
  { key: "highlights", label: "Highlights", type: "lines", span: true },
];

const SOCIAL_FIELDS: FieldDef[] = [
  { key: "label", label: "Label (bv. GitHub)" },
  { key: "url", label: "URL", span: true },
];

const BLOG_FIELDS: FieldDef[] = [
  { key: "slug", label: "Slug (url-vriendelijk, bv. mijn-artikel)" },
  { key: "date", label: "Datum (JJJJ-MM-DD)" },
  { key: "tag", label: "Tag (bv. AI, Release, Leren)" },
  { key: "title", label: "Titel" },
  { key: "excerpt", label: "Samenvatting (kort)", type: "textarea", span: true },
  { key: "content", label: "Inhoud — lege regel = nieuwe paragraaf", type: "textarea", span: true },
];

const STAT_FIELDS: FieldDef[] = [
  { key: "value", label: "Waarde (bv. 20+)" },
  { key: "label", label: "Omschrijving" },
];

const PROFILE_FIELDS: FieldDef[] = [
  { key: "name", label: "Naam" },
  { key: "kicker", label: "Kicker (boven de titel)" },
  { key: "title", label: "Functie-titel" },
  { key: "location", label: "Locatie" },
  { key: "email", label: "E-mailadres" },
  { key: "availability", label: "Beschikbaarheid" },
  { key: "githubUsername", label: "GitHub-gebruikersnaam" },
  { key: "linkedinUrl", label: "LinkedIn-URL" },
  { key: "intro", label: "Intro (HTML mag, bv. <strong>woorden</strong>)", type: "textarea", span: true },
];

/* ------------------------------------------------------------------ */
/*  Dashboard                                                          */
/* ------------------------------------------------------------------ */
export default function Dashboard() {
  const { content, hasOverrides, save, reset, exportFile, lang, setLang } = useContent();
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem("portfolio-dash") === "ok",
  );
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<Tab>("Profiel");
  const [draft, setDraft] = useState<SiteContent>(content);

  // Houd de draft synchroon met de context (bv. na reset in een andere tab)
  useEffect(() => {
    setDraft(content);
  }, [content]);

  /** Wijziging doorvoeren in draft én direct opslaan (auto-save). */
  const update = (fn: (c: SiteContent) => void) => {
    const next: SiteContent = structuredClone(draft);
    fn(next);
    setDraft(next);
    save(next);
  };

  const dirty = useMemo(() => hasOverrides, [hasOverrides]);

  /* ---- toegang ---- */
  if (!unlocked) {
    return (
      <div className="dash-gate">
        <form
          className="dash-gate-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (code === OWNER_CODE) {
              sessionStorage.setItem("portfolio-dash", "ok");
              setUnlocked(true);
            } else {
              setError(true);
            }
          }}
        >
          <div className="dash-logo">AD<span>.</span></div>
          <h1>Content-dashboard</h1>
          <p>Voer de eigenaarscode in om de site-inhoud te beheren.</p>
          <input
            type="password"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError(false);
            }}
            placeholder="Eigenaarscode"
            autoFocus
          />
          {error && <p className="dash-error">❌ Verkeerde code</p>}
          <button className="btn btn-yellow" type="submit">Inloggen →</button>
          <Link to="/" className="dash-back">← Terug naar de site</Link>
        </form>
      </div>
    );
  }

  /* ---- werkblad ---- */
  return (
    <div className="dash">
      <header className="dash-header">
        <div className="dash-brand">
          <Link to="/" className="dash-logo">AD<span>.</span></Link>
          <strong>Content-dashboard</strong>
        </div>
        <div className="dash-status">
          <div className="lang-switch" role="group" aria-label="Taal kiezen">
            <button
              className={lang === "nl" ? "active" : ""}
              onClick={() => setLang("nl")}
              title="Nederlandse content bewerken"
            >
              NL
            </button>
            <button
              className={lang === "en" ? "active" : ""}
              onClick={() => setLang("en")}
              title="Edit English content"
            >
              EN
            </button>
          </div>
          <span className={`pill ${dirty ? "pill-warn" : "pill-ok"}`}>
            {dirty ? "● Niet-gepubliceerde wijzigingen actief" : "● Gelijk aan gepubliceerde site"}
          </span>
        </div>
        <div className="dash-actions">
          <Link to="/" className="btn-mini">🌐 Bekijk site</Link>
          <button className="btn-mini" onClick={exportFile}>⬇️ Exporteer site.{lang}.json</button>
          <button
            className="btn-mini danger"
            onClick={() => {
              if (confirm("Wijzigingen ongedaan maken en terug naar de gepubliceerde versie?")) {
                reset();
              }
            }}
          >
            ↺ Reset
          </button>
          <button
            className="btn-mini danger"
            onClick={() => {
              sessionStorage.removeItem("portfolio-dash");
              setUnlocked(false);
            }}
          >
            Uitloggen
          </button>
        </div>
      </header>

      <div className="dash-body">
        <nav className="dash-tabs" aria-label="Dashboard-secties">
          {TABS.map((t) => (
            <button
              key={t}
              className={tab === t ? "active" : ""}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </nav>

        <div className="dash-main">
          <p className="dash-help">
            💾 Wijzigingen worden <strong>automatisch opgeslagen in je browser</strong> —
            je bewerkt nu de <strong>{lang === "nl" ? "Nederlandse" : "Engelse"}</strong> content.
            Voor publicatie: <button className="linklike" onClick={exportFile}>exporteer site.{lang}.json</button>,
            vervang het bestand in <code>src/content/</code> en push naar GitHub.
          </p>

          {/* ---------- PROFIEL ---------- */}
          {tab === "Profiel" && (
            <section className="dash-section">
              <h2>Profiel</h2>
              <div className="field-grid">
                {PROFILE_FIELDS.map((def) => (
                  <Field
                    key={def.key}
                    def={def}
                    value={(draft.profile as unknown as Item)[def.key]}
                    onChange={(v) => update((c) => {
                      (c.profile as unknown as Item)[def.key] = v;
                    })}
                  />
                ))}
              </div>
            </section>
          )}

          {/* ---------- STATS & STACK ---------- */}
          {tab === "Stats & Stack" && (
            <>
              <section className="dash-section">
                <h2>Statistieken (hero)</h2>
                <ListEditor
                  items={draft.stats as unknown as Item[]}
                  fields={STAT_FIELDS}
                  makeBlank={() => ({ id: uid(), value: "Nieuw", label: "Omschrijving" })}
                  onChange={(next) => update((c) => { c.stats = next as unknown as SiteContent["stats"]; })}
                  addLabel="Statistiek toevoegen"
                />
              </section>
              <section className="dash-section">
                <h2>Stack-chips</h2>
                <div className="field-grid">
                  <Field
                    def={{ key: "stack", label: "Technologieën", type: "lines", span: true }}
                    value={draft.stack}
                    onChange={(v) => update((c) => { c.stack = v as string[]; })}
                  />
                </div>
              </section>
            </>
          )}

          {/* ---------- DIENSTEN ---------- */}
          {tab === "Diensten" && (
            <section className="dash-section">
              <h2>Diensten</h2>
              <ListEditor
                items={draft.services as unknown as Item[]}
                fields={SERVICE_FIELDS}
                makeBlank={() => ({
                  id: uid(),
                  icon: "✨",
                  title: "Nieuwe dienst",
                  description: "Beschrijving…",
                  points: [],
                })}
                onChange={(next) => update((c) => { c.services = next as unknown as SiteContent["services"]; })}
                addLabel="Dienst toevoegen"
              />
            </section>
          )}

          {/* ---------- APPS ---------- */}
          {tab === "Apps" && (
            <section className="dash-section">
              <h2>Apps (downloads)</h2>
              <ListEditor
                items={draft.apps as unknown as Item[]}
                fields={APP_FIELDS}
                makeBlank={() => ({
                  id: uid(),
                  icon: "📱",
                  name: "Nieuwe app",
                  platform: "Android · APK",
                  description: "Beschrijving…",
                  version: "v0.1",
                  size: "~10 MB",
                  os: "Android 8+",
                  downloadUrl: "",
                  available: false,
                })}
                onChange={(next) => update((c) => { c.apps = next as unknown as SiteContent["apps"]; })}
                addLabel="App toevoegen"
              />
            </section>
          )}

          {/* ---------- WEBSITES ---------- */}
          {tab === "Websites" && (
            <section className="dash-section">
              <h2>Websites</h2>
              <ListEditor
                items={draft.websites as unknown as Item[]}
                fields={WEBSITE_FIELDS}
                makeBlank={() => ({
                  id: uid(),
                  icon: "🌐",
                  kicker: "Nieuw project",
                  title: "Titel",
                  description: "Beschrijving…",
                  url: "#",
                })}
                onChange={(next) => update((c) => { c.websites = next as unknown as SiteContent["websites"]; })}
                addLabel="Website toevoegen"
              />
            </section>
          )}

          {/* ---------- GITHUB ---------- */}
          {tab === "GitHub" && (
            <>
              <section className="dash-section">
                <h2>GitHub-profiel</h2>
                <div className="field-grid">
                  <Field
                    def={{ key: "profileUrl", label: "Profiel-URL", span: true }}
                    value={draft.github.profileUrl}
                    onChange={(v) => update((c) => { c.github.profileUrl = v as string; })}
                  />
                </div>
              </section>
              <section className="dash-section">
                <h2>Repository's</h2>
                <ListEditor
                  items={draft.github.repos as unknown as Item[]}
                  fields={REPO_FIELDS}
                  makeBlank={() => ({
                    id: uid(),
                    icon: "📦",
                    name: "nieuwe-repo",
                    description: "Beschrijving…",
                    stars: 0,
                    forks: 0,
                    lang: "TypeScript",
                    color: "#3178C6",
                    url: "https://github.com/",
                  })}
                  onChange={(next) => update((c) => { c.github.repos = next as unknown as SiteContent["github"]["repos"]; })}
                  addLabel="Repo toevoegen"
                />
              </section>
            </>
          )}

          {/* ---------- PROJECTEN ---------- */}
          {tab === "Projecten" && (
            <section className="dash-section">
              <h2>Projecten (met detailpagina's)</h2>
              <ListEditor
                items={draft.projects as unknown as Item[]}
                fields={PROJECT_FIELDS}
                makeBlank={() => ({
                  id: uid(),
                  slug: `project-${uid()}`,
                  icon: "🚀",
                  kicker: "Categorie · Tech",
                  title: "Nieuw project",
                  description: "Korte beschrijving…",
                  longDescription: "Uitgebreide beschrijving…",
                  tech: [],
                  status: "Actief",
                  highlights: [],
                  url: "#",
                  githubUrl: "https://github.com/",
                })}
                onChange={(next) => update((c) => { c.projects = next as unknown as SiteContent["projects"]; })}
                addLabel="Project toevoegen"
              />
            </section>
          )}

          {/* ---------- BLOG ---------- */}
          {tab === "Blog" && (
            <section className="dash-section">
              <h2>Blogartikelen</h2>
              <ListEditor
                items={draft.blog as unknown as Item[]}
                fields={BLOG_FIELDS}
                makeBlank={() => ({
                  slug: `artikel-${uid()}`,
                  date: new Date().toISOString().slice(0, 10),
                  tag: "Leren",
                  title: "Nieuw artikel",
                  excerpt: "Korte samenvatting…",
                  content: "Eerste paragraaf.\n\nTweede paragraaf.",
                })}
                onChange={(next) => update((c) => { c.blog = next as unknown as SiteContent["blog"]; })}
                addLabel="Artikel toevoegen"
              />
            </section>
          )}

          {/* ---------- CONTACT ---------- */}
          {tab === "Contact" && (
            <>
              <section className="dash-section">
                <h2>Contact-tekst</h2>
                <div className="field-grid">
                  <Field
                    def={{ key: "intro", label: "Intro", type: "textarea", span: true }}
                    value={draft.contact.intro}
                    onChange={(v) => update((c) => { c.contact.intro = v as string; })}
                  />
                </div>
              </section>
              <section className="dash-section">
                <h2>Sociale links</h2>
                <ListEditor
                  items={draft.contact.socials as unknown as Item[]}
                  fields={SOCIAL_FIELDS}
                  makeBlank={() => ({ id: uid(), label: "Nieuw", url: "#" })}
                  onChange={(next) => update((c) => { c.contact.socials = next as unknown as SiteContent["contact"]["socials"]; })}
                  addLabel="Link toevoegen"
                />
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
