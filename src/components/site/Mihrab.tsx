import Image from "./SiteImage";
import { ARCH, archPath, starPath } from "./geometry";

const CELL = 40;
const TILES = ["var(--tile-mustard)", "var(--tile-teal)", "var(--tile-plaster)", "var(--tile-brick)"];

/** Tiles mirror around the centre line, as they would on a real arch. */
const field = Array.from({ length: ARCH.height / CELL }, (_, row) =>
  Array.from({ length: ARCH.width / CELL }, (_, col) => {
    const cx = col * CELL + CELL / 2;
    const cy = row * CELL + CELL / 2;
    const fromCentre = Math.abs(col - 4.5) - 0.5;
    const edge = col === 0 || col === 9;
    const inOpening = !edge && (cy > 200 || (cy > 125 && fromCentre < 3) || (cy > 90 && fromCentre < 1.5));
    if (inOpening) return null;
    const tone = edge && row > 5 ? (row % 2 ? 1 : 0) : (fromCentre + row * 3) % 4;
    return { key: `${row}-${col}`, d: starPath(cx, cy, CELL / 2 - 0.75), fill: TILES[tone], delay: Math.round(Math.hypot(cx - 200, cy - 60) * 2.2) };
  })
)
  .flat()
  .filter((t) => t !== null);

/** The portrait, framed in a cusped arch with a tiled surround that assembles on load. */
export function Mihrab({ src, alt, id, priority = false, sizes }: { src: string; alt: string; id: string; priority?: boolean; sizes: string }) {
  return (
    <figure className="ss-mihrab">
      <svg className="ss-mihrab-tiles" viewBox={`0 0 ${ARCH.width} ${ARCH.height}`} aria-hidden="true">
        <defs>
          <clipPath id={id} clipPathUnits="objectBoundingBox">
            <path d={`${archPath()}Z`} transform={`scale(${1 / ARCH.width} ${1 / ARCH.height})`} />
          </clipPath>
        </defs>
        <rect width={ARCH.width} height={ARCH.height} fill="var(--tile-lapis)" />
        {field.map((t) => (
          <path key={t.key} className="ss-tile" d={t.d} fill={t.fill} style={{ "--d": `${t.delay}ms` } as React.CSSProperties} />
        ))}
        <path d={`${archPath(-13)}`} className="ss-mihrab-band" />
      </svg>
      <div className="ss-mihrab-opening" style={{ clipPath: `url(#${id})` }}>
        <div className="ss-mihrab-photo">
          <Image src={src} alt={alt} fill priority={priority} sizes={sizes} />
        </div>
      </div>
      <svg className="ss-mihrab-line" viewBox={`0 0 ${ARCH.width} ${ARCH.height}`} aria-hidden="true">
        <path d={archPath()} pathLength={1} />
      </svg>
    </figure>
  );
}
