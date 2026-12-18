import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import siteNl from "../content/site.nl.json";
import siteEn from "../content/site.en.json";
import { ui, type Lang, type UiText } from "../i18n";

/**
 * ContentContext — de brug tussen je site, je talen en je dashboard.
 *
 * Zo werkt het:
 *  1. site.nl.json en site.en.json (src/content) = gepubliceerde inhoud per taal.
 *  2. Het dashboard schrijft WIJZIGINGEN naar localStorage (alleen in jouw
 *     browser), apart per taal.
 *  3. Jouw browser toont de gewijzigde versie; bezoekers zien de JSON-versie.
 *  4. "Exporteer site.{taal}.json" → vervang het bestand in src/content/ en
 *     push → iedereen ziet je wijzigingen.
 */

export type SiteContent = typeof siteNl;

const LANG_KEY = "portfolio-react-lang";
const contentKey = (lang: Lang) => `portfolio-react-content-${lang}`;

type ContentContextValue = {
  /** De actieve taal. */
  lang: Lang;
  /** Wissel tussen nl en en (wordt onthouden). */
  setLang: (l: Lang) => void;
  /** UI-teksten voor de actieve taal. */
  t: UiText;
  /** Content voor de actieve taal (eigenaar-overrides of JSON). */
  content: SiteContent;
  /** Of er niet-gepubliceerde eigenaar-wijzigingen actief zijn (huidige taal). */
  hasOverrides: boolean;
  /** Wijzigingen opslaan voor de huidige taal (gaat naar localStorage). */
  save: (next: SiteContent) => void;
  /** Wijzigingen voor de huidige taal ongedaan maken. */
  reset: () => void;
  /** Huidige inhoud als bestand downloaden voor publicatie. */
  exportFile: () => void;
};

const ContentContext = createContext<ContentContextValue | null>(null);

function loadOverrides(lang: Lang): SiteContent | null {
  try {
    const raw = localStorage.getItem(contentKey(lang));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && "profile" in parsed) {
      return parsed as SiteContent;
    }
    return null;
  } catch {
    return null;
  }
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === "en" || saved === "nl" ? saved : "nl";
  });
  const [overrides, setOverrides] = useState<Record<string, SiteContent | null>>({});

  const overridesFor = (l: Lang) => overrides[l] ?? loadOverrides(l);

  // Houd overrides synchroon tussen tabs/vensters
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key.startsWith("portfolio-react-content-")) {
        setOverrides((prev) => ({ ...prev }));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(LANG_KEY, l);
    document.documentElement.setAttribute("lang", l);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
  }, [lang]);

  const save = useCallback(
    (next: SiteContent) => {
      localStorage.setItem(contentKey(lang), JSON.stringify(next));
      setOverrides((prev) => ({ ...prev, [lang]: next }));
    },
    [lang],
  );

  const reset = useCallback(() => {
    localStorage.removeItem(contentKey(lang));
    setOverrides((prev) => ({ ...prev, [lang]: null }));
  }, [lang]);

  const exportFile = useCallback(() => {
    const data = JSON.stringify(overridesFor(lang) ?? (lang === "en" ? siteEn : siteNl), null, 2);
    const blob = new Blob([data + "\n"], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `site.${lang}.json`;
    a.click();
    URL.revokeObjectURL(url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, overrides]);

  const value = useMemo<ContentContextValue>(() => {
    const current = overridesFor(lang);
    return {
      lang,
      setLang,
      t: ui[lang] as UiText,
      content: (current ?? (lang === "en" ? siteEn : siteNl)) as SiteContent,
      hasOverrides: current !== null,
      save,
      reset,
      exportFile,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, overrides, save, reset, exportFile]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useContent moet binnen <ContentProvider> gebruikt worden");
  return ctx;
}
