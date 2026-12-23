"use client";

import { useEffect, useRef } from "react";
import { cellHash, starPoints } from "./geometry";

const TILE_VARS = ["--tile-lapis", "--tile-teal", "--tile-mustard", "--tile-brick"];

/**
 * A star-and-cross lattice that fills its positioned parent.
 * Tiles near the pointer glaze over and turn 45°, and a click sends a ripple outward.
 * The loop sleeps as soon as every tile has settled, so an idle page costs nothing.
 */
export function JaliField({ cell = 64, className, rippleOnEnter = true }: { cell?: number; className?: string; rippleOnEnter?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0;
    let rows = 0;
    let width = 0;
    let height = 0;
    let energy = new Float32Array(0);
    let line = "";
    let tiles: string[] = [];
    let pointer: { x: number; y: number } | null = null;
    let ripples: { x: number; y: number; t: number }[] = [];
    let raf = 0;
    let last = 0;
    let visible = false;

    const readColors = () => {
      const css = getComputedStyle(canvas);
      line = css.getPropertyValue("--jali-line").trim() || "#999";
      tiles = TILE_VARS.map((v) => css.getPropertyValue(v).trim());
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      ctx.strokeStyle = line;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const e = energy[y * cols + x];
          const pts = starPoints(x * cell, y * cell, (cell / 2) * (1 - 0.12 * Math.sin(e * Math.PI)), (e * Math.PI) / 4);
          ctx.beginPath();
          pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
          ctx.closePath();
          if (e > 0.01) {
            ctx.globalAlpha = Math.min(1, e);
            ctx.fillStyle = tiles[Math.floor(cellHash(x, y) * 997) % tiles.length];
            ctx.fill();
            ctx.globalAlpha = 1;
          }
          ctx.stroke();
        }
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const reach = cell * 2.4;
      const limit = Math.hypot(width, height);
      ripples = ripples.filter((r) => ((now - r.t) / 1000) * 900 < limit);
      let moving = ripples.length > 0;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          let target = cellHash(x, y) > 0.955 ? 1 : 0;
          if (pointer) {
            const d = Math.hypot(x * cell - pointer.x, y * cell - pointer.y);
            target = Math.max(target, 1 - d / reach);
          }
          for (const r of ripples) {
            const ring = ((now - r.t) / 1000) * 900;
            const d = Math.hypot(x * cell - r.x, y * cell - r.y);
            if (Math.abs(d - ring) < cell * 1.3) target = 1;
          }
          const diff = target - energy[i];
          if (Math.abs(diff) > 0.004) {
            energy[i] += diff * (1 - Math.exp(-dt * (diff > 0 ? 11 : 2.2)));
            moving = true;
          } else {
            energy[i] = target;
          }
        }
      }
      draw();
      raf = moving && visible ? requestAnimationFrame(frame) : 0;
    };

    const wake = () => {
      if (reduce || raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = r.width;
      height = r.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const nextCols = Math.ceil(width / cell) + 1;
      const nextRows = Math.ceil(height / cell) + 1;
      if (nextCols !== cols || nextRows !== rows) {
        cols = nextCols;
        rows = nextRows;
        energy = new Float32Array(cols * rows);
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (cellHash(x, y) > 0.955) energy[y * cols + x] = 1;
      }
      draw();
    };

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer = local(e);
      wake();
    };
    const onLeave = () => {
      pointer = null;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      ripples.push({ ...local(e), t: performance.now() });
      wake();
    };

    readColors();
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const themeWatch = new MutationObserver(() => {
      readColors();
      draw();
    });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-ss-theme"] });

    let greeted = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && rippleOnEnter && !greeted) {
          greeted = true;
          ripples.push({ x: width * 0.76, y: height * 0.5, t: performance.now() + 350 });
        }
        wake();
      },
      { threshold: 0.15 }
    );
    io.observe(host);

    if (!reduce) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
      host.addEventListener("pointerdown", onDown);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeWatch.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
    };
  }, [cell, rippleOnEnter]);

  return <canvas ref={ref} className={`ss-jali ${className ?? ""}`} aria-hidden="true" />;
}
