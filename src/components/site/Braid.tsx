"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useCalmMotion } from "./useCalmMotion";

const TURNS = 5;
const STEP = 80;
const H = TURNS * STEP;

/** One strand crossing the centre once per STEP; `dir` mirrors it. */
function strand(dir: 1 | -1, from = 0, to = TURNS) {
  let d = `M${30 + dir * (from % 2 ? -20 : 20)} ${from * STEP}`;
  for (let i = from; i < to; i++) {
    const a = 30 + dir * (i % 2 ? -20 : 20);
    const b = 30 + dir * (i % 2 ? 20 : -20);
    d += `C${a} ${i * STEP + 40} ${b} ${i * STEP + 40} ${b} ${(i + 1) * STEP}`;
  }
  return d;
}

/** Engineering and delivery as two threads that weave together as the section scrolls by. */
export function Braid() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useCalmMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.6"] });
  const clip = useTransform(scrollYProgress, (v) => `inset(0 0 ${(1 - v) * 100}% 0)`);

  return (
    <div ref={ref} className="ss-braid" aria-hidden="true">
      <motion.svg viewBox={`0 0 60 ${H}`} preserveAspectRatio="xMidYMin meet" style={reduce ? undefined : { clipPath: clip }}>
        <path d={strand(1)} className="ss-strand-a" />
        <path d={strand(-1)} className="ss-strand-gap" />
        <path d={strand(-1)} className="ss-strand-b" />
        {/* Every other crossing, the first thread passes back over the second. */}
        {[1, 3].map((i) => (
          <g key={i}>
            <path d={strand(1, i, i + 1)} className="ss-strand-gap" />
            <path d={strand(1, i, i + 1)} className="ss-strand-a" />
          </g>
        ))}
      </motion.svg>
    </div>
  );
}
