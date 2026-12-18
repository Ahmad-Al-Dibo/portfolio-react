import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import defaultContent from "../content/site.json";

/**
 * ContentContext — de brug tussen je site en je dashboard.
 *
 * Zo werkt het:
 *  1. site.json (src/content) = de gepubliceerde inhoud (bron van waarheid in git).
 *  2. Het dashboard schrijft WIJZIGINGEN naar localStorage (alleen in jouw browser).
 *  3. Jouw browser toont de gewijzigde versie; bezoekers zien de site.json-versie.
 *  4. Klik in het dashboard op "Exporteer site.json" → vervang het bestand in
 *     src/content/ en push → iedereen ziet je wijzigingen.
 */

export type SiteContent = typeof defaultContent;

const STORAGE_KEY = "portfolio-react-content";

type ContentContextValue = {
  /** De inhoud die deze bezoeker ziet (eigenaar-overrides of site.json). */
  content: SiteContent;
  /** Of er niet-gepubliceerde eigenaar-wijzigingen actief zijn. */
  hasOverrides: boolean;
  /** Wijzigingen opslaan (gaat naar localStorage). */
  save: (next: SiteContent) => void;
  /** Wijzigingen ongedaan maken → terug naar site.json. */
  reset: () => void;
  /** Huidige inhoud als bestand downloaden voor publicatie. */
  exportFile: () => void;
};

const ContentContext = createContext<ContentContextValue | null>(null);

function loadOverrides(): SiteContent | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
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
  const [overrides, setOverrides] = useState<SiteContent | null>(() => loadOverrides());

  // Houd overrides synchroon tussen tabs/vensters
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setOverrides(loadOverrides());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const save = useCallback((next: SiteContent) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setOverrides(next);
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setOverrides(null);
  }, []);

  const exportFile = useCallback(() => {
    const data = JSON.stringify(overrides ?? defaultContent, null, 2);
    const blob = new Blob([data + "\n"], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "site.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [overrides]);

  const value = useMemo<ContentContextValue>(
    () => ({
      content: overrides ?? (defaultContent as SiteContent),
      hasOverrides: overrides !== null,
      save,
      reset,
      exportFile,
    }),
    [overrides, save, reset, exportFile],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useContent moet binnen <ContentProvider> gebruikt worden");
  return ctx;
}
