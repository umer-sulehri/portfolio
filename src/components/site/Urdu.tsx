/** Nastaliq companion to an English heading. Decorative: the English text carries the meaning. */
export function Urdu({ children, className }: { children: string; className?: string }) {
  return (
    <span className={`ss-urdu ${className ?? ""}`} lang="ur" dir="rtl" aria-hidden="true">
      {children}
    </span>
  );
}
