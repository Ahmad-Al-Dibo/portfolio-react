/** Gele penseelstreek-onderstreping onder een woord (zoals yehia.tech). */
export default function Brush({ children }: { children: React.ReactNode }) {
  return (
    <span className="marked">
      {children}
      <svg className="brush" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 400 40">
        <path d="M14 14 C90 8 230 7 330 9 C366 10 390 13 394 20 C397 26 388 31 372 31 C300 32 160 34 40 34 C16 34 4 30 4 23 C4 17 8 14 14 14 Z" />
      </svg>
    </span>
  );
}

/** Kicker-label met geel vierkantje. */
export function Label({ children, invert = false }: { children: React.ReactNode; invert?: boolean }) {
  return (
    <p className={`label ${invert ? "label-invert" : ""}`}>
      <span className="label-box" aria-hidden="true" />
      {children}
    </p>
  );
}
