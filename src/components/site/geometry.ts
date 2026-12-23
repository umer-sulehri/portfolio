/**
 * Tile geometry shared by the lattice, the arch and the project art.
 * The base unit is the khatam: the eight-point star made of two overlaid squares.
 * Stars placed on a square grid with R = cell / 2 leave cross-shaped tiles between them,
 * the star-and-cross pattern used on Lahore's tiled monuments.
 */

const INNER = Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8);

export function starPoints(cx: number, cy: number, r: number, rotation = 0): [number, number][] {
  return Array.from({ length: 16 }, (_, i) => {
    const radius = i % 2 === 0 ? r : r * INNER;
    const a = rotation + (i * Math.PI) / 8;
    return [cx + Math.cos(a) * radius, cy + Math.sin(a) * radius];
  });
}

export function starPath(cx: number, cy: number, r: number): string {
  // Fixed precision keeps server and client markup identical.
  return `M${starPoints(cx, cy, r)
    .map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`)
    .join("L")}Z`;
}

/** Stable pseudo-random value in [0, 1) for a grid cell. */
export function cellHash(x: number, y: number): number {
  let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export const ARCH = { width: 400, height: 520, springline: 232 } as const;

/** Cusped (multifoil) Mughal arch: five foils a side, meeting at a pointed apex. */
export function archPath(inset = 0): string {
  const side: [number, number][] = [
    [46 + inset, ARCH.springline],
    [54 + inset, 182 + inset * 0.3],
    [80 + inset * 0.9, 138 + inset * 0.6],
    [116 + inset * 0.6, 104 + inset * 0.8],
    [158 + inset * 0.3, 78 + inset],
    [200, 44 + inset * 1.3],
  ];
  const arc = (from: [number, number], to: [number, number], flat: number) => {
    const chord = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const r = (chord * flat).toFixed(1);
    return `A${r} ${r} 0 0 1 ${to[0].toFixed(1)} ${to[1].toFixed(1)}`;
  };
  const mirrored = side.map(([x, y]) => [ARCH.width - x, y] as [number, number]).reverse();
  let d = `M${side[0][0]} ${ARCH.height}V${ARCH.springline}`;
  for (let i = 1; i < side.length; i++) d += arc(side[i - 1], side[i], i === side.length - 1 ? 1.1 : 0.58);
  for (let i = 1; i < mirrored.length; i++) d += arc(mirrored[i - 1], mirrored[i], i === 1 ? 1.1 : 0.58);
  return `${d}V${ARCH.height}`;
}
