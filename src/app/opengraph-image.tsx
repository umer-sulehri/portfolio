import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { ARCH, archPath, starPath } from "@/components/site/geometry";

export const alt = "Muhammad Umer Sulehri, Software Engineer and Project Manager";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TILES = ["#e2a730", "#11666d", "#f1ead9", "#a63a20"];

export default async function OpengraphImage() {
  const portrait = await readFile(path.join(process.cwd(), "public/images/umer-portrait.png"));
  const src = `data:image/png;base64,${portrait.toString("base64")}`;
  const stars = Array.from({ length: 130 }, (_, i) => {
    const col = i % 10;
    const row = Math.floor(i / 10);
    const tone = (Math.abs(col - 4.5) - 0.5 + row * 3) % 4;
    return `<path d="${starPath(col * 40 + 20, row * 40 + 20, 19)}" fill="${TILES[tone]}"/>`;
  }).join("");
  // The renderer ignores images nested in an SVG, so the photo sits underneath and shows through the opening.
  const wall = `M0 0H${ARCH.width}V${ARCH.height}H0Z${archPath()}Z`;
  const arch = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ARCH.width} ${ARCH.height}"><defs><clipPath id="a"><path clip-rule="evenodd" d="${wall}"/></clipPath></defs><g clip-path="url(#a)"><rect width="400" height="520" fill="#1b3f94"/>${stars}<path d="${archPath(-13)}Z" fill="#1b3f94"/></g><path d="${archPath()}" fill="none" stroke="#e2a730" stroke-width="3"/></svg>`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f4f5f0", color: "#111a33" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, paddingLeft: 72 }}>
          <div style={{ fontSize: 34, color: "#1f449c" }}>Muhammad Umer Sulehri</div>
          <div style={{ fontSize: 66, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05, marginTop: 20 }}>Software engineer, project manager, founder</div>
          <div style={{ fontSize: 28, color: "#37405a", marginTop: 28 }}>Lahore, Pakistan. Open to remote roles</div>
        </div>
        <div style={{ position: "relative", display: "flex", width: 485, height: 630, background: "#050506", overflow: "hidden" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" width={510} height={680} src={src} style={{ position: "absolute", left: -12, top: -34 }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" width={485} height={630} src={`data:image/svg+xml;base64,${Buffer.from(arch).toString("base64")}`} style={{ position: "absolute", left: 0, top: 0 }} />
        </div>
      </div>
    ),
    size
  );
}
