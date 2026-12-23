import { starPath } from "./geometry";

/** Drawn cover for a project that has no screenshot yet. */
export function TileArt({ seed }: { seed: number }) {
  const cells = [];
  for (let y = -2; y <= 2; y++) {
    for (let x = -4; x <= 4; x++) {
      const ring = Math.max(Math.abs(x), Math.abs(y));
      if (ring < 2) continue;
      cells.push(<path key={`${x}${y}`} d={starPath(400 + x * 100, 250 + y * 100, 50)} opacity={(ring + Math.abs(x * y) + seed) % 3 === 0 ? 0.9 : 0.28} />);
    }
  }
  return (
    <svg className="ss-tile-art" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="currentColor">{cells}</g>
      <g className="ss-tile-art-core" fill="none" stroke="currentColor" strokeWidth="2">
        {[144, 116, 88, 60, 32].map((r, i) => (
          <path key={r} d={starPath(400, 250, r)} fill={i % 2 ? "currentColor" : "none"} fillOpacity={0.35 + i * 0.12} />
        ))}
      </g>
    </svg>
  );
}
