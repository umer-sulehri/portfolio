import { starPath } from "./geometry";

const OUTER = starPath(16, 16, 15);
const INNER = starPath(16, 16, 6.5);

/** The khatam, used as the site mark and as a separator. */
export function Star({ size = 32, className, hollow = true }: { size?: number; className?: string; hollow?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d={hollow ? OUTER + INNER : OUTER} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
